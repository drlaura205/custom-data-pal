import { useEffect, useMemo, useState } from "react";
import { Check, Copy, SkipForward, Wallet, X } from "lucide-react";
import { toast } from "sonner";
import { ar } from "@/lib/arabic";
import { tierDisplayLabel } from "@/lib/machines";
import { networkLabel, payoutNetAmount, trustWalletLink } from "@/lib/quickPayQueue";
import type { WithdrawReq } from "@/context/AdminContext";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

interface QuickPayQueueModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialQueue: WithdrawReq[];
  liveWithdrawals: WithdrawReq[];
  onPay: (id: string) => Promise<void>;
  onReject: (id: string) => Promise<void>;
}

export function QuickPayQueueModal({
  open,
  onOpenChange,
  initialQueue,
  liveWithdrawals,
  onPay,
  onReject,
}: QuickPayQueueModalProps) {
  const [queue, setQueue] = useState<WithdrawReq[]>(initialQueue);
  const [cursor, setCursor] = useState(0);
  const [paidCount, setPaidCount] = useState(0);
  const [rejectedCount, setRejectedCount] = useState(0);
  const [skippedIds, setSkippedIds] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (open) {
      setQueue(initialQueue);
      setCursor(0);
      setPaidCount(0);
      setRejectedCount(0);
      setSkippedIds([]);
      setBusy(false);
    }
  }, [open, initialQueue]);

  const liveById = useMemo(
    () => new Map(liveWithdrawals.map((w) => [w.id, w])),
    [liveWithdrawals],
  );

  const rawItem = queue[cursor];
  const current = rawItem ? liveById.get(rawItem.id) ?? rawItem : undefined;
  const total = queue.length;
  const isDone = !current || cursor >= total;

  const advanceFrom = (startIdx: number) => {
    let next = startIdx + 1;
    while (next < queue.length) {
      const entry = queue[next];
      const live = entry ? liveById.get(entry.id) ?? entry : undefined;
      if (live && live.status === "Pending") break;
      next += 1;
    }
    setCursor(next);
  };

  const handleMarkPaid = async () => {
    if (!current || busy) return;
    if (current.status !== "Pending") {
      advanceFrom(cursor);
      return;
    }
    setBusy(true);
    try {
      await onPay(current.id);
      setPaidCount((n) => n + 1);
      toast.success(ar("Marked as Paid"));
      advanceFrom(cursor);
    } catch {
      toast.error(ar("Could not mark as Paid. Please try again."));
    } finally {
      setBusy(false);
    }
  };

  const handleReject = async () => {
    if (!current || busy) return;
    if (current.status !== "Pending") {
      advanceFrom(cursor);
      return;
    }
    setBusy(true);
    try {
      await onReject(current.id);
      setRejectedCount((n) => n + 1);
      toast.error(ar("Withdrawal rejected and refunded"));
      advanceFrom(cursor);
    } catch {
      toast.error(ar("Could not reject withdrawal. Please try again."));
    } finally {
      setBusy(false);
    }
  };

  const handleSkip = () => {
    if (!current || busy) return;
    setSkippedIds((prev) => (prev.includes(current.id) ? prev : [...prev, current.id]));
    advanceFrom(cursor);
  };

  const handleReviewSkipped = () => {
    const remaining = skippedIds
      .map((id) => liveById.get(id) ?? queue.find((q) => q.id === id))
      .filter((w): w is WithdrawReq => Boolean(w && w.status === "Pending"));
    setQueue(remaining);
    setCursor(0);
    setSkippedIds([]);
  };

  const copyAddress = (address: string) => {
    navigator.clipboard.writeText(address);
    toast.success(ar("Address copied"));
  };

  const pendingSkippedCount = skippedIds.filter((id) => {
    const live = liveById.get(id);
    return !live || live.status === "Pending";
  }).length;

  const netAmt = current ? payoutNetAmount(current) : 0;
  const netLabel = current ? networkLabel(current.network, current.address) : "TRC-20";
  const progressPct = total > 0 ? Math.min(100, Math.round((Math.min(cursor, total) / total) * 100)) : 100;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md w-[calc(100vw-2rem)] max-h-[90vh] overflow-y-auto rounded-2xl p-5 sm:p-6">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between gap-2 pr-6 text-base font-bold">
            <span>{ar("Quick-Pay Queue")}</span>
            {!isDone && (
              <span className="text-xs font-semibold text-primary">
                {cursor + 1} / {total}
              </span>
            )}
          </DialogTitle>
        </DialogHeader>

        <div className="h-1.5 w-full rounded-full bg-secondary overflow-hidden">
          <div className="h-full bg-primary transition-all duration-200" style={{ width: `${progressPct}%` }} />
        </div>

        {isDone ? (
          <div className="space-y-4 py-2 text-center">
            <p className="text-lg font-bold text-foreground">{ar("Queue finished")}</p>
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl border border-border bg-secondary/50 p-3">
                <p className="text-xl font-bold text-primary">{paidCount}</p>
                <p className="text-xs text-muted-foreground">{ar("Paid")}</p>
              </div>
              <div className="rounded-xl border border-border bg-secondary/50 p-3">
                <p className="text-xl font-bold text-destructive">{rejectedCount}</p>
                <p className="text-xs text-muted-foreground">{ar("Rejected")}</p>
              </div>
              <div className="rounded-xl border border-border bg-secondary/50 p-3">
                <p className="text-xl font-bold text-muted-foreground">{pendingSkippedCount}</p>
                <p className="text-xs text-muted-foreground">{ar("Skipped")}</p>
              </div>
            </div>
            <div className="flex flex-col gap-2">
              {pendingSkippedCount > 0 && (
                <Button variant="outline" onClick={handleReviewSkipped} className="w-full h-11 font-semibold">
                  {ar("Review skipped")} ({pendingSkippedCount})
                </Button>
              )}
              <Button onClick={() => onOpenChange(false)} className="w-full h-11 font-semibold">
                {ar("Close Queue")}
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="rounded-xl border border-border bg-secondary/40 p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-base font-bold text-foreground truncate"><bdi>{current.name}</bdi></p>
                  <p className="text-xs text-muted-foreground"><bdi>{current.phone}</bdi></p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded border bg-primary/15 text-primary border-primary/30">
                    <bdi>{ar(tierDisplayLabel(current.tier))}</bdi>
                  </span>
                  <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded border bg-secondary text-foreground border-border">
                    {netLabel}
                  </span>
                </div>
              </div>

              <div className="rounded-lg bg-background/80 border border-border/70 p-3 flex items-baseline justify-between">
                <span className="text-xs text-muted-foreground">{ar("Send (after 8% tax)")}</span>
                <div className="text-right">
                  <span className="text-2xl font-bold text-primary">${netAmt.toFixed(2)}</span>
                  <span className="block text-[11px] text-muted-foreground">
                    {ar("Request")}: ${current.amount.toFixed(2)}
                  </span>
                </div>
              </div>

              <div className="space-y-1">
                <span className="text-[11px] uppercase text-muted-foreground">{netLabel} {ar("Address")}</span>
                {current.address ? (
                  <button
                    type="button"
                    onClick={() => copyAddress(current.address)}
                    className="w-full flex items-center justify-between gap-2 rounded-lg border border-border bg-background/80 px-3 py-2 text-left hover:border-primary/50"
                  >
                    <span className="text-xs font-mono text-foreground break-all"><bdi>{current.address}</bdi></span>
                    <Copy size={14} className="shrink-0 text-muted-foreground" />
                  </button>
                ) : (
                  <p className="text-xs text-destructive">{ar("No wallet address on file")}</p>
                )}
              </div>

              {current.status !== "Pending" && (
                <p className="text-xs font-semibold text-destructive">
                  {ar("Status changed")}: {ar(current.status)}
                </p>
              )}
            </div>

            <div className="space-y-2.5">
              {current.address && current.status === "Pending" ? (
                <a
                  href={trustWalletLink(current.address, netAmt, current.network)}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-center gap-2 w-full h-12 rounded-xl bg-primary text-primary-foreground text-sm font-bold hover:opacity-90"
                >
                  <Wallet size={16} />
                  {ar("Pay in Trust Wallet")} (${netAmt.toFixed(2)})
                </a>
              ) : (
                <Button disabled className="w-full h-12 rounded-xl text-sm font-bold">
                  <Wallet size={16} />
                  {ar("Pay in Trust Wallet")}
                </Button>
              )}

              <Button
                onClick={handleMarkPaid}
                disabled={busy}
                variant="secondary"
                className="w-full h-12 rounded-xl bg-primary/15 text-primary border border-primary/30 hover:bg-primary/25 text-sm font-bold"
              >
                <Check size={16} />
                {busy ? ar("Saving...") : current.status === "Pending" ? ar("Mark Paid & Next") : ar("Next")}
              </Button>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-1">
              <Button variant="outline" size="sm" onClick={handleSkip} disabled={busy} className="h-10 text-xs font-semibold">
                <SkipForward size={13} />
                {ar("Skip")}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleReject}
                disabled={busy || current.status !== "Pending"}
                className="h-10 text-xs font-semibold text-destructive border-destructive/30 hover:bg-destructive/10"
              >
                <X size={13} />
                {ar("Reject")}
              </Button>
              <Button variant="ghost" size="sm" onClick={() => onOpenChange(false)} disabled={busy} className="h-10 text-xs font-semibold">
                {ar("Close Queue")}
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}