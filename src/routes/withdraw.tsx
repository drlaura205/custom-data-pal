import { Button } from "@/components/ui/button";
import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Headphones } from "@/components/PhotoIcons";
import { AuthGate } from "@/components/AuthGate";
import { BottomNav } from "@/components/BottomNav";
import { useApp } from "@/context/AppContext";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { MIN_WITHDRAWAL, isWithdrawWindowOpen } from "@/lib/withdrawWindow";
import { autoRefundExpired } from "@/lib/autoRefundExpired";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";

export const Route = createFileRoute("/withdraw")({
  head: () => ({ meta: [
    { title: "Valnix | Withdraw" },
    { name: "description", content: "Valnix withdraw: access your employee account, work items and earnings." },
    { property: "og:title", content: "Valnix | Withdraw" },
    { property: "og:description", content: "Valnix withdraw: access your employee account, work items and earnings." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
 
  component: () => (<AuthGate><Withdraw /></AuthGate>),
});

const PRESETS = [MIN_WITHDRAWAL, 15, 50, 100, 300, 500, 1000, 3000, 5000, 10000, 30000, 50000];

function Withdraw() {
  const { user, withdraw } = useApp();
  const nav = useNavigate();
  const [amount, setAmount] = useState<number | null>(null);
  const [pwd, setPwd] = useState("");
  const [walletType, setWalletType] = useState<"Main" | "Commission">("Main");
  const [network, setNetwork] = useState<"TRC-20" | "BEP-20">("TRC-20");
  const [walletPickerOpen, setWalletPickerOpen] = useState(false);
  const [networkPickerOpen, setNetworkPickerOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [hasPending, setHasPending] = useState(false);
  const [lastRefunded, setLastRefunded] = useState(false);
  const [confirmAddrOpen, setConfirmAddrOpen] = useState(false);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    (async () => {
      await autoRefundExpired(user.id);
      const { count } = await (supabase as any)
        .from("withdrawals")
        .select("id", { count: "exact", head: true })
        .eq("user_id", user.id)
        .in("status", ["Pending", "pending", "Processing", "processing"]);
      if (!cancelled) setHasPending((count || 0) > 0);

      const { data: last } = await (supabase as any)
        .from("withdrawals")
        .select("status")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      const s = String(last?.status || "").toLowerCase();
      if (!cancelled) setLastRefunded(["rejected", "failed", "cancelled"].includes(s));
    })();
    return () => { cancelled = true; };
  }, [user]);

  if (!user) return null;

  const wallet = network === "BEP-20" ? (user.walletAddressBep20 || "") : (user.walletAddress || "");
  const walletDisplay = wallet
    ? wallet.match(/.{1,18}/g)?.slice(0, 3).join("\n") || wallet
    : "Not set";

  const commissionBal = Number(user.referralRewards || 0);
  const mainBal = Math.max(0, Number(user.balance || 0) - commissionBal);
  const availableBal = walletType === "Commission" ? commissionBal : mainBal;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user.withdrawEnabled) {
      setContactOpen(true);
      return;
    }
    if (!user.fundPassword) {
      toast.error("Please set a 6-digit fund password first");
      nav({ to: "/fund-password" });
      return;
    }
    if (!isWithdrawWindowOpen()) {
      return toast.error("Withdrawals are open Monday–Friday, 09:00–20:00 UK time.");
    }
    if (hasPending) {
      return toast.error("You already have a pending withdrawal. Wait until it's processed before requesting another.");
    }
    if (!wallet) {
      return toast.error(`Please set your ${network} wallet address first`);
    }
    const n = amount || 0;
    if (lastRefunded && n !== MIN_WITHDRAWAL) {
      setConfirmAddrOpen(true);
      return;
    }
    if (n < MIN_WITHDRAWAL) return toast.error(`Minimum withdrawal is $${MIN_WITHDRAWAL}`);
    if (n - availableBal > 0.001) return toast.error(`Insufficient ${walletType} Wallet balance`);
    if (pwd.length !== 6) return toast.error("Fund password must be 6 digits");
    const r = await withdraw(n, pwd, walletType, network);
    if (r.ok) { toast.success(r.msg); nav({ to: "/account" }); }
    else toast.error(r.msg);
  };

  return (
    <div className="mx-auto min-h-screen w-full max-w-md bg-background pb-24">
      {/* Header */}
      <div className="bg-card px-4 pt-3 pb-4 flex items-center justify-between">
        <Button variant="ghost" onClick={() => nav({ to: "/account" })} className="p-1">
          <ChevronLeft className="text-muted-foreground" size={26} />
        </Button>
        <h1 className="text-lg font-bold text-foreground">Withdrawal</h1>
        <Link to="/history" className="text-sm text-foreground">Withdrawal record</Link>
      </div>

      <div className="p-3 space-y-3">


        <div className="bg-card rounded-xl px-5 py-4">
          <div className="py-3 border-b border-border text-base text-foreground">
            Main Wallet: {mainBal.toFixed(2)}
          </div>
          <div className="py-3 text-base text-foreground">
            Commission Wallet: {commissionBal.toFixed(2)}
          </div>
        </div>

        {hasPending && (
          <div className="bg-secondary border border-primary text-primary rounded-xl px-4 py-3 text-sm">
            You have a pending withdrawal in progress. New withdrawals on either network are blocked until it's processed.
          </div>
        )}

        {/* Wallet Type + Network + Method */}
        <div className="bg-card rounded-xl px-5 py-2">
          <Button variant="ghost"
            type="button"
            onClick={() => setWalletPickerOpen(true)}
            className="w-full flex items-center justify-between py-4 border-b border-border"
          >
            <span className="text-foreground">Wallet Type</span>
            <div className="flex items-center gap-1 text-muted-foreground">
              <span>{walletType} Wallet</span>
              <ChevronRight size={18} />
            </div>
          </Button>
          <Button variant="ghost"
            type="button"
            onClick={() => setNetworkPickerOpen(true)}
            className="w-full flex items-center justify-between py-4 border-b border-border"
          >
            <span className="text-foreground">Network</span>
            <div className="flex items-center gap-1 text-muted-foreground">
              <span>{network} USDT</span>
              <ChevronRight size={18} />
            </div>
          </Button>
          <div className="flex items-start justify-between py-4 gap-3">
            <span className="text-foreground pt-1">Withdrawal address</span>
            <div className="flex items-start gap-1 flex-1 justify-end">
              <div className="text-right text-foreground leading-6">
                <div>{network === "BEP-20" ? "BEP-20 (BSC) USDT" : "TRC-20 (TRON) USDT"}</div>
                {wallet ? (
                  <pre className="font-sans text-sm whitespace-pre-wrap break-all text-right">{walletDisplay}</pre>
                ) : (
                  <Link to={network === "BEP-20" ? "/wallet-address-bep20" : "/wallet-address"} className="text-primary text-sm">Set wallet</Link>
                )}
              </div>
              <ChevronRight size={18} className="text-muted-foreground mt-1" />
            </div>
          </div>
        </div>


        {/* Amount grid */}
        <div className="bg-card rounded-xl px-5 pt-5 pb-5">
          <p className="text-muted-foreground mb-4">Withdrawal amount</p>
          <div className="grid grid-cols-4 gap-3">
            {PRESETS.map((p) => {
              const active = amount === p;
              return (
                <Button variant="ghost"
                  key={p}
                  type="button"
                  onClick={() => setAmount(p)}
                  className={`rounded-lg border py-3 text-base font-bold transition ${
                    active
                      ? "border-primary bg-secondary text-primary"
                      : "border-border bg-card text-foreground"
                  }`}
                >
                  {p}
                </Button>
              );
            })}
          </div>
        </div>

        {/* Fund password */}
        <form onSubmit={submit} className="space-y-3">
          <div className="bg-card rounded-xl px-5 py-5 flex items-start justify-between gap-4">
            <span className="text-foreground whitespace-nowrap">Fund<br/>password</span>
            {user.fundPassword ? (
              <input
                type="password" inputMode="numeric" maxLength={6}
                value={pwd} onChange={(e) => setPwd(e.target.value.replace(/\D/g, ""))}
                placeholder="Please input fund password"
                className="flex-1 text-right outline-none text-foreground placeholder:text-muted-foreground bg-transparent"
              />
            ) : (
              <Link to="/fund-password" className="text-primary text-sm">Set 6-digit fund password</Link>
            )}
          </div>

          <Button variant="ghost"
            type="submit"
            className="w-full rounded-md bg-primary hover:bg-primary py-3.5 text-base font-medium text-primary-foreground transition"
          >
            Submit
          </Button>

          <p className="text-center text-[11px] text-muted-foreground">
            Minimum ${MIN_WITHDRAWAL} · Mon–Fri · Processing 1–72 hours · TRC-20 / BEP-20
          </p>
        </form>
      </div>

      {/* Online Service bubble */}
      <div className="fixed bottom-24 right-3 flex flex-col items-center">
        <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center shadow-lg">
          <Headphones className="text-primary-foreground" size={22} />
        </div>
        <span className="text-[11px] font-bold text-foreground mt-0.5 leading-tight text-center">Online<br/>Service</span>
      </div>

      <BottomNav />

      <Dialog open={contactOpen} onOpenChange={setContactOpen}>
        <DialogContent className="max-w-xs rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-center">Please contact the hiring manager</DialogTitle>
          </DialogHeader>
          <DialogFooter>
            <Button variant="ghost"
              onClick={() => setContactOpen(false)}
              className="w-full rounded-md bg-primary hover:bg-primary py-2.5 text-sm font-semibold text-primary-foreground"
            >
              OK
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={confirmAddrOpen} onOpenChange={setConfirmAddrOpen}>
        <DialogContent className="max-w-xs rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-center">Confirm your wallet address</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-foreground text-center px-2">
            Your previous withdrawal was refunded. To confirm your wallet address is correct, please withdraw the minimum amount of <span className="font-bold text-primary">${MIN_WITHDRAWAL}</span> first. After it's paid, you can withdraw normally.
          </p>
          <DialogFooter>
            <Button variant="ghost"
              onClick={() => { setAmount(MIN_WITHDRAWAL); setConfirmAddrOpen(false); }}
              className="w-full rounded-md bg-primary hover:bg-primary py-2.5 text-sm font-semibold text-primary-foreground"
            >
              Use ${MIN_WITHDRAWAL}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>


      <Dialog open={walletPickerOpen} onOpenChange={setWalletPickerOpen}>
        <DialogContent className="max-w-xs rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-center">Select wallet</DialogTitle>
          </DialogHeader>
          <div className="space-y-2">
            {(["Main", "Commission"] as const).map((w) => {
              const bal = w === "Commission" ? commissionBal : mainBal;
              const active = walletType === w;
              return (
                <Button variant="ghost"
                  key={w}
                  onClick={() => { setWalletType(w); setWalletPickerOpen(false); }}
                  className={`w-full flex items-center justify-between rounded-lg border px-4 py-3 text-left ${
                    active ? "border-primary bg-secondary" : "border-border bg-card"
                  }`}
                >
                  <span className="font-semibold text-foreground">{w} Wallet</span>
                  <span className="text-sm text-foreground">{bal.toFixed(2)} USDT</span>
                </Button>
              );
            })}
            <p className="text-[11px] text-muted-foreground text-center pt-1">
              One withdrawal per wallet per day
            </p>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={networkPickerOpen} onOpenChange={setNetworkPickerOpen}>
        <DialogContent className="max-w-xs rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-center">Select network</DialogTitle>
          </DialogHeader>
          <div className="space-y-2">
            {(["TRC-20", "BEP-20"] as const).map((n) => {
              const active = network === n;
              const addr = n === "BEP-20" ? user.walletAddressBep20 : user.walletAddress;
              return (
                <Button variant="ghost"
                  key={n}
                  onClick={() => { setNetwork(n); setNetworkPickerOpen(false); }}
                  className={`w-full flex items-center justify-between rounded-lg border px-4 py-3 text-left ${
                    active ? "border-primary bg-secondary" : "border-border bg-card"
                  }`}
                >
                  <div>
                    <div className="font-semibold text-foreground">{n} USDT</div>
                    <div className="text-[11px] text-muted-foreground">{n === "BEP-20" ? "Binance Smart Chain" : "TRON"}</div>
                  </div>
                  <span className="text-[11px] text-muted-foreground max-w-[120px] truncate">{addr || "Not set"}</span>
                </Button>
              );
            })}
            <p className="text-[11px] text-muted-foreground text-center pt-1">
              Pending withdrawals on either network block new requests.
            </p>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
