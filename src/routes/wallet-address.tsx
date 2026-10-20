import { ar } from "@/lib/arabic";
import { Button } from "@/components/ui/button";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { ChevronLeft, Headphones } from "@/components/PhotoIcons";
import { AuthGate } from "@/components/AuthGate";
import { useApp } from "@/context/AppContext";
import { toast } from "sonner";

export const Route = createFileRoute("/wallet-address")({
  head: () => ({ meta: [
    { title: ar("Valnix | TRC-20 Wallet Address") },
    { name: "description", content: ar("Valnix trc-20 wallet address: access your employee account, work items and earnings.") },
    { property: "og:title", content: ar("Valnix | TRC-20 Wallet Address") },
    { property: "og:description", content: ar("Valnix trc-20 wallet address: access your employee account, work items and earnings.") },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
 
  component: () => (<AuthGate><WalletAddress /></AuthGate>),
});

function WalletAddress() {
  const { user, updateUser } = useApp();
  const nav = useNavigate();
  const [name, setName] = useState("");
  const [addr, setAddr] = useState(user?.walletAddress || "");

  if (!user) return null;

  const save = async () => {
    if (!name.trim()) return toast.error(ar("Please enter account holder name"));
    if (!/^T[1-9A-HJ-NP-Za-km-z]{33}$/.test(addr)) {
      return toast.error(ar("Invalid TRC-20 address. Must start with T and be 34 chars."));
    }
    try { await updateUser({ walletAddress: addr }); } catch (e: any) { return toast.error(ar(e?.message || "Failed to save")); }
    toast.success(ar("Wallet address saved"));
    nav({ to: "/personal-info" });
  };

  return (
    <div className="mx-auto min-h-screen w-full max-w-md bg-background flex flex-col">
      {/* Header */}
      <div className="relative bg-card px-4 pt-12 pb-4 border-b border-border">
        <Button variant="ghost" onClick={() => nav({ to: "/personal-info" })} className="absolute left-3 top-12 flex h-9 w-9 items-center justify-center">
          <ChevronLeft size={24} className="text-muted-foreground" />
        </Button>
        <h1 className="text-center text-lg font-bold text-foreground">{ar("Wallet Address")}</h1>
      </div>

      <div className="bg-card">
        <div className="flex items-start justify-between px-5 py-4 border-b border-border">
          <span className="text-[15px] font-bold text-foreground leading-tight">{ar("Account")}<br/>{ar("Holder Name")}</span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value.toUpperCase())}
            placeholder={ar("Enter name")}
            className="flex-1 ml-4 text-right bg-transparent outline-none text-sm text-foreground placeholder:text-muted-foreground"
          />
        </div>

        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <span className="text-[15px] font-bold text-foreground">{ar("Wallet")}</span>
          <span className="text-sm text-foreground">{ar("TRC-USDT")}</span>
        </div>

        <div className="flex items-start justify-between px-5 py-4 border-b border-border">
          <span className="text-[15px] font-bold text-foreground leading-tight">{ar("Wallet")}<br/>{ar("Nmuber")}</span>
          <input
            value={addr}
            onChange={(e) => setAddr(e.target.value.trim())}
            placeholder={ar("Please enter Wallet address")}
            className="flex-1 ml-4 text-right bg-transparent outline-none text-sm text-foreground placeholder:text-muted-foreground font-mono"
          />
        </div>
      </div>

      <div className="px-6 pt-6">
        <p className="text-center text-sm text-muted-foreground leading-relaxed">{ar("Please make sure that the bound U address is exactly the same as your account address, otherwise the withdrawal will not be successful.")}</p>

        <Button variant="ghost"
          onClick={save}
          className="mt-8 w-full rounded-full bg-primary py-4 text-base font-bold text-primary-foreground shadow active:scale-[0.98]"
        >{ar("Please add your TRC-20 wallet address")}</Button>
      </div>

      <Headphones className="hidden" />
      <div className="fixed bottom-6 right-4 flex flex-col items-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg">
          <Headphones size={22} />
        </span>
        <span className="mt-1 text-[11px] font-bold text-foreground leading-tight text-center">{ar("Online")}<br/>{ar("Service")}</span>
      </div>
    </div>
  );
}
