import { Button } from "@/components/ui/button";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { AuthGate } from "@/components/AuthGate";
import { PageHeader } from "@/components/PageHeader";
import { useApp } from "@/context/AppContext";
import { toast } from "sonner";
import { QRCodeSVG } from "qrcode.react";
import { Copy, AlertTriangle, ChevronRight, Camera, ArrowLeft, X } from "@/components/PhotoIcons";

export const Route = createFileRoute("/recharge")({
  head: () => ({ meta: [
    { title: "Valnix | Recharge" },
    { name: "description", content: "Valnix recharge: choose BEP-20 or TRC-20, send USDT and submit your proof." },
    { property: "og:title", content: "Valnix | Recharge" },
    { property: "og:description", content: "Valnix recharge: choose BEP-20 or TRC-20, send USDT and submit your proof." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: () => (<AuthGate><Recharge /></AuthGate>),
});

type Network = "TRC-20" | "BEP-20";

// Official deposit addresses (hardcoded anti-tamper source of truth).
const ADDRESSES: Record<Network, string> = {
  "TRC-20": "TJQWue5JDTkKtjthKzT5BkvF4weZXA8qBG",
  "BEP-20": "0xa29948dFe42b6FA02887B5aCCF3B4df020D6ACdE",
};

const CHANNELS: { network: Network; label: string; chain: string }[] = [
  { network: "BEP-20", label: "USDT (BEP20)", chain: "BNB Smart Chain" },
  { network: "TRC-20", label: "USDT (TRC20)", chain: "TRON Network" },
];

function Recharge() {
  const { user, submitDeposit } = useApp();
  const [network, setNetwork] = useState<Network | null>(null);
  const [amount, setAmount] = useState("");
  const [txid, setTxid] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (!user) return null;
  const address = network ? ADDRESSES[network] : "";

  const copy = async () => {
    await navigator.clipboard.writeText(address);
    toast.success("Address copied");
  };

  const pickFile = (f: File | null) => {
    if (f && !f.type.startsWith("image/")) return toast.error("Please choose an image");
    if (f && f.size > 5 * 1024 * 1024) return toast.error("Image must be under 5 MB");
    setFile(f);
    setPreview(f ? URL.createObjectURL(f) : null);
  };

  const reset = () => { setNetwork(null); setAmount(""); setTxid(""); pickFile(null); };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!network) return;
    const n = parseFloat(amount);
    if (isNaN(n) || n <= 0) return toast.error("Enter a valid amount");
    if (txid.trim().length < 6 || txid.trim().length > 120) return toast.error("Enter the transaction ID (TXID)");
    if (!file) return toast.error("Upload your transfer screenshot");
    setBusy(true);
    const r = await submitDeposit(n, txid.trim(), network, file);
    setBusy(false);
    if (r.ok) { toast.success(r.msg); reset(); } else toast.error(r.msg);
  };

  return (
    <div className="mx-auto min-h-screen w-full max-w-md bg-app-gradient pb-12">
      <PageHeader title="Recharge" />

      <div className="-mt-4 px-5 space-y-4">
        <div className="flex items-center justify-between rounded-2xl bg-secondary px-5 py-4 shadow-card">
          <span className="text-sm text-muted-foreground">Balance</span>
          <span className="text-2xl font-bold text-foreground">{user.balance.toFixed(2)} USDT</span>
        </div>

        {!network && (
          <div className="space-y-3">
            <p className="px-1 text-sm font-semibold">Choose recharge network</p>
            {CHANNELS.map((c) => (
              <button key={c.network} type="button" onClick={() => setNetwork(c.network)}
                className="flex w-full items-center gap-4 rounded-2xl bg-card p-5 text-left shadow-card active:scale-[0.99] transition">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-accent text-xl font-bold text-accent-foreground">₮</span>
                <span className="flex-1">
                  <span className="block font-bold">{c.label}</span>
                  <span className="block text-xs text-muted-foreground">{c.chain} · handling fee 0.00%</span>
                </span>
                <ChevronRight className="text-accent" />
              </button>
            ))}
          </div>
        )}

        {network && (
          <>
            <button type="button" onClick={reset} className="flex items-center gap-1 text-sm font-medium text-primary">
              <ArrowLeft size={16} /> Change network
            </button>

            <div className="rounded-2xl bg-card p-6 shadow-elevated text-center">
              <p className="text-xs uppercase text-muted-foreground">Recharge channel</p>
              <p className="mt-1 text-base font-bold text-primary">USDT — {network === "TRC-20" ? "TRC20 (TRON)" : "BEP20 (BNB Smart Chain)"}</p>

              {address ? (
                <>
                  <div className="mx-auto mt-5 inline-block rounded-2xl bg-card p-4 shadow-md ring-1 ring-border">
                    <QRCodeSVG value={address} size={180} />
                  </div>
                  <p className="mt-5 text-xs uppercase text-muted-foreground">Deposit address</p>
                  <p className="mt-1 break-all rounded-lg bg-secondary px-3 py-2 text-xs font-mono">{address}</p>
                  <Button onClick={copy} className="mt-4 rounded-full px-6"><Copy size={16} /> Copy address</Button>
                </>
              ) : (
                <p className="mt-5 rounded-lg bg-secondary px-3 py-4 text-sm text-muted-foreground">This channel is temporarily unavailable. Please use TRC20 or contact support.</p>
              )}
            </div>

            {address && (
              <form onSubmit={submit} className="rounded-2xl bg-card p-5 shadow-card space-y-3">
                <h3 className="text-sm font-bold">After paying, submit your proof</h3>
                <div>
                  <label className="mb-1 block text-xs uppercase text-muted-foreground">Amount (USDT)</label>
                  <input type="number" step="0.01" min="0" value={amount} onChange={(e) => setAmount(e.target.value)}
                    className="w-full rounded-xl border border-input bg-background px-4 py-3 text-base outline-none focus:ring-2 focus:ring-ring" placeholder="0.00" />
                </div>
                <div>
                  <label className="mb-1 block text-xs uppercase text-muted-foreground">Transaction ID (TXID)</label>
                  <input value={txid} onChange={(e) => setTxid(e.target.value)} maxLength={120}
                    className="w-full rounded-xl border border-input bg-background px-4 py-3 text-sm font-mono outline-none focus:ring-2 focus:ring-ring" placeholder="Paste transaction hash" />
                </div>
                <div>
                  <label className="mb-1 block text-xs uppercase text-muted-foreground">Transfer screenshot</label>
                  {preview ? (
                    <div className="relative inline-block">
                      <img src={preview} alt="Transfer screenshot" className="h-28 w-28 rounded-xl object-cover ring-1 ring-border" />
                      <button type="button" onClick={() => pickFile(null)} aria-label="Remove screenshot"
                        className="absolute -right-2 -top-2 rounded-full bg-destructive p-1 text-destructive-foreground"><X size={14} /></button>
                    </div>
                  ) : (
                    <label className="flex h-28 w-28 cursor-pointer items-center justify-center rounded-xl bg-secondary text-accent">
                      <Camera size={28} />
                      <input type="file" accept="image/*" className="hidden" onChange={(e) => pickFile(e.target.files?.[0] ?? null)} />
                    </label>
                  )}
                </div>
                <Button type="submit" disabled={busy} className="w-full rounded-full py-3 font-bold">
                  {busy ? "Submitting…" : "Recharge now"}
                </Button>
              </form>
            )}

            <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-4">
              <div className="flex items-center gap-2 text-destructive">
                <AlertTriangle size={18} /><p className="text-sm font-bold">Warning</p>
              </div>
              <ul className="mt-2 list-disc pl-5 text-xs text-muted-foreground space-y-1">
                <li>Send only USDT on the {network} network. Other networks result in permanent loss.</li>
                <li>Funds are credited after admin reviews your TXID and screenshot.</li>
              </ul>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
