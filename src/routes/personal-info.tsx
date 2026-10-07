import { ar } from "@/lib/arabic";
import { Button } from "@/components/ui/button";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight, Headphones, IdCard } from "@/components/PhotoIcons";
import { AuthGate } from "@/components/AuthGate";
import { useApp } from "@/context/AppContext";

export const Route = createFileRoute("/personal-info")({
  head: () => ({ meta: [
    { title: ar("Valnix | Personal Information") },
    { name: "description", content: ar("Valnix personal information: access your employee account, work items and earnings.") },
    { property: "og:title", content: ar("Valnix | Personal Information") },
    { property: "og:description", content: ar("Valnix personal information: access your employee account, work items and earnings.") },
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
        <h1 className="text-center text-lg font-bold text-foreground">{ar("Personal information")}</h1>
      </div>

      <div className="flex-1 bg-background">
        <Row label={ar("Head portrait")} to="/personal-info">
           <IdCard size={36} />
        </Row>
        <Row label={ar("Mobile number")}>
          <span className="text-foreground">{ar(phoneDigits)}</span>
        </Row>
         <Row label={ar("Name")} to="/kyc"><span className="text-muted-foreground">{ar("Click Settings")}</span></Row>
        <Row label={ar("Wallet address (TRC-20)")} to="/wallet-address">
          <span className={user.walletAddress ? "text-foreground max-w-[160px] truncate" : "text-muted-foreground"}>
            {ar(user.walletAddress || "Click Settings")}
          </span>
        </Row>
        <Row label={ar("Wallet address (BEP-20)")} to="/wallet-address-bep20">
          <span className={user.walletAddressBep20 ? "text-foreground max-w-[160px] truncate" : "text-muted-foreground"}>
            {ar(user.walletAddressBep20 || "Click Settings")}
          </span>
        </Row>
         <Row label={ar("Login password")} to="/login-password"><span className="text-muted-foreground">{ar("Click Settings")}</span></Row>
        <Row label={ar("Fund password")} to="/fund-password">
          <span className={user.fundPassword ? "text-foreground" : "text-muted-foreground"}>
            {ar(user.fundPassword ? "••••••" : "Click Settings")}
          </span>
        </Row>
        <Row label={<span className="text-muted-foreground">{ar("Empty the cache")}</span>} to="/personal-info" />
         <Row label={ar("KYC · Personal details")} to="/kyc"><span className="text-muted-foreground">{ar("Click Settings")}</span></Row>
      </div>

      {/* Online Service floating */}
      <Link to="/account" className="fixed bottom-24 right-4 flex flex-col items-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg">
          <Headphones size={22} />
        </span>
        <span className="mt-1 text-[11px] font-bold text-foreground leading-tight text-center">{ar("Online")}<br/>{ar("Service")}</span>
      </Link>

      {/* Exit login */}
      <Button variant="ghost"
        onClick={() => { logout(); nav({ to: "/login" }); }}
        className="w-full bg-gradient-to-r from-secondary to-primary py-4 text-base font-bold text-primary-foreground active:scale-[0.99]"
      >{ar("Exit login")}</Button>
    </div>
  );
}

function Row({ label, children, to }: { label: React.ReactNode; children?: React.ReactNode; to?: string }) {
  const content = (
    <div className="flex items-center justify-between bg-card px-5 py-4 border-b border-border">
      <span className="text-[15px] font-bold text-foreground">{ar(label)}</span>
      <div className="flex items-center gap-2 text-sm">
        {ar(children)}
        {ar(to && <ChevronRight size={18} className="text-muted-foreground" />)}
      </div>
    </div>
  );
  return to ? <Link to={to as any} className="block active:bg-background">{ar(content)}</Link> : content;
}
