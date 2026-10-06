import { Button } from "@/components/ui/button";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight, Headphones } from "lucide-react";
import { AuthGate } from "@/components/AuthGate";
import { useApp } from "@/context/AppContext";

export const Route = createFileRoute("/personal-info")({
  head: () => ({ meta: [
    { title: "Valnix | Personal Information" },
    { name: "description", content: "Valnix personal information: access your employee account, work items and earnings." },
    { property: "og:title", content: "Valnix | Personal Information" },
    { property: "og:description", content: "Valnix personal information: access your employee account, work items and earnings." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
 
  component: () => (<AuthGate><PersonalInfo /></AuthGate>),
});

function PersonalInfo() {
  const { user, logout } = useApp();
  const nav = useNavigate();
  if (!user) return null;

  const phoneDigits = user.phone.replace(/\D/g, "").replace(/^591/, "");

  return (
    <div className="mx-auto min-h-screen w-full max-w-md bg-background flex flex-col">
      {/* Header */}
      <div className="relative bg-card px-4 pt-12 pb-4 border-b border-border">
        <Button variant="ghost" onClick={() => nav({ to: "/account" })} className="absolute left-3 top-12 flex h-9 w-9 items-center justify-center">
          <ChevronLeft size={24} className="text-muted-foreground" />
        </Button>
        <h1 className="text-center text-lg font-bold text-foreground">Personal information</h1>
      </div>

      <div className="flex-1 bg-background">
        <Row label="Head portrait" to="/personal-info">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-primary via-primary to-primary text-primary-foreground text-xs font-black">
            {phoneDigits.slice(-2) || "V"}
          </span>
        </Row>
        <Row label="Mobile number">
          <span className="text-foreground">{phoneDigits}</span>
        </Row>
        <Row label="Name" to="/personal-info"><span className="text-muted-foreground">Click Settings</span></Row>
        <Row label="Wallet address (TRC-20)" to="/wallet-address">
          <span className={user.walletAddress ? "text-foreground max-w-[160px] truncate" : "text-muted-foreground"}>
            {user.walletAddress || "Click Settings"}
          </span>
        </Row>
        <Row label="Wallet address (BEP-20)" to="/wallet-address-bep20">
          <span className={user.walletAddressBep20 ? "text-foreground max-w-[160px] truncate" : "text-muted-foreground"}>
            {user.walletAddressBep20 || "Click Settings"}
          </span>
        </Row>
        <Row label="Login password" to="/personal-info"><span className="text-muted-foreground">Click Settings</span></Row>
        <Row label="Fund password" to="/fund-password">
          <span className={user.fundPassword ? "text-foreground" : "text-muted-foreground"}>
            {user.fundPassword ? "••••••" : "Click Settings"}
          </span>
        </Row>
        <Row label={<span className="text-muted-foreground">Empty the cache</span>} to="/personal-info" />
      </div>

      {/* Online Service floating */}
      <Link to="/account" className="fixed bottom-24 right-4 flex flex-col items-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg">
          <Headphones size={22} />
        </span>
        <span className="mt-1 text-[11px] font-bold text-foreground leading-tight text-center">Online<br/>Service</span>
      </Link>

      {/* Exit login */}
      <Button variant="ghost"
        onClick={() => { logout(); nav({ to: "/login" }); }}
        className="w-full bg-gradient-to-r from-secondary to-primary py-4 text-base font-bold text-primary-foreground active:scale-[0.99]"
      >
        Exit login
      </Button>
    </div>
  );
}

function Row({ label, children, to }: { label: React.ReactNode; children?: React.ReactNode; to?: string }) {
  const content = (
    <div className="flex items-center justify-between bg-card px-5 py-4 border-b border-border">
      <span className="text-[15px] font-bold text-foreground">{label}</span>
      <div className="flex items-center gap-2 text-sm">
        {children}
        {to && <ChevronRight size={18} className="text-muted-foreground" />}
      </div>
    </div>
  );
  return to ? <Link to={to as any} className="block active:bg-background">{content}</Link> : content;
}
