import { ar } from "@/lib/arabic";
import { Button } from "@/components/ui/button";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { AuthGate } from "@/components/AuthGate";
import { PageHeader } from "@/components/PageHeader";
import { useApp } from "@/context/AppContext";
import { toast } from "sonner";

export const Route = createFileRoute("/fund-password")({
  head: () => ({ meta: [
    { title: ar("Valnix | Fund Password") },
    { name: "description", content: ar("Valnix fund password: access your employee account, work items and earnings.") },
    { property: "og:title", content: ar("Valnix | Fund Password") },
    { property: "og:description", content: ar("Valnix fund password: access your employee account, work items and earnings.") },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
 
  component: () => (<AuthGate><FundPwd /></AuthGate>),
});

function FundPwd() {
  const { user, updateUser } = useApp();
  const nav = useNavigate();
  const [pwd, setPwd] = useState("");
  const [conf, setConf] = useState("");

  if (!user) return null;

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pwd.length !== 6) return toast.error(ar("PIN must be 6 digits"));
    if (pwd !== conf) return toast.error(ar("PINs do not match"));
    await updateUser({ fundPassword: pwd });
    toast.success(ar("Fund password saved"));
    nav({ to: "/account" });
  };

  return (
    <div className="mx-auto min-h-screen w-full max-w-md bg-app-gradient pb-16">
      <PageHeader title={ar("Fund Password")} />

      <div className="-mt-4 px-5">
        <form onSubmit={save} className="rounded-2xl bg-card p-5 shadow-elevated space-y-4">
          <p className="text-xs text-muted-foreground">
            {ar(user.fundPassword ? "Update your 6-digit fund password." : "Set a 6-digit PIN for withdrawals.")}
          </p>
          <Pin label={ar("New PIN")} value={pwd} onChange={setPwd} />
          <Pin label={ar("Confirm PIN")} value={conf} onChange={setConf} />
          <Button variant="ghost" type="submit" className="w-full rounded-full bg-primary-gradient py-3.5 text-base font-bold text-primary-foreground shadow-elevated active:scale-[0.98] transition-transform">{ar("Save Fund Password")}</Button>
        </form>
      </div>
    </div>
  );
}

function Pin({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-semibold uppercase tracking-normal text-muted-foreground">{ar(label)}</label>
      <input
        type="password" inputMode="numeric" maxLength={6}
        value={value} onChange={(e) => onChange(e.target.value.replace(/\D/g, ""))}
        placeholder={ar("••••••")}
        className="w-full rounded-xl border border-input bg-background px-4 py-3 text-base tracking-normal outline-none focus:ring-2 focus:ring-ring"
      />
    </div>
  );
}
