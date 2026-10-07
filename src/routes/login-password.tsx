import { ar } from "@/lib/arabic";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { AuthGate } from "@/components/AuthGate";
import { Button } from "@/components/ui/button";
import { ChevronLeft, Lock } from "@/components/PhotoIcons";
import { changeLoginPassword } from "@/lib/personal-details";

export const Route = createFileRoute("/login-password")({
  head: () => ({ meta: [
    { title: ar("Valnix | Change Login Password") },
    { name: "description", content: "Update your Valnix employee account login password." },
    { property: "og:title", content: ar("Valnix | Change Login Password") },
    { property: "og:description", content: "Manage your Valnix login password securely." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }), component: () => <AuthGate><Password /></AuthGate>,
});
function Password() {
  const nav = useNavigate();
  const [current, setCurrent] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (password !== confirm) { toast.error(ar("Passwords do not match")); return; }
    if (password === current) { toast.error(ar("Choose a different new password")); return; }
    setBusy(true);
    try { await changeLoginPassword(current, password); setCurrent(""); setPassword(""); setConfirm(""); toast.success(ar("Login password updated")); nav({ to: "/personal-info" }); }
    catch (error) { toast.error(ar(error instanceof Error ? error.message : "Could not update password")); }
    finally { setBusy(false); }
  }
  return <main className="mx-auto min-h-screen max-w-md bg-background">
    <header className="relative flex h-20 items-center justify-center border-b border-border bg-card"><Button variant="ghost" size="icon" aria-label={ar("Back to personal information")} onClick={() => nav({ to: "/personal-info" })} className="absolute left-3"><ChevronLeft /></Button><h1 className="text-lg font-bold">{ar("Login password")}</h1></header>
    <form onSubmit={submit} className="space-y-5 px-5 py-7">
      <Lock size={48} />
      {ar(([{ label: "Current password", value: current, setter: setCurrent, auto: "current-password" }, { label: "New password", value: password, setter: setPassword, auto: "new-password" }, { label: "Confirm new password", value: confirm, setter: setConfirm, auto: "new-password" }]).map(field => <label key={field.label} className="block text-sm font-semibold">{ar(field.label)}<input required type="password" minLength={6} autoComplete={field.auto} value={field.value} onChange={e => field.setter(e.target.value)} className="mt-2 block h-12 w-full rounded-lg border border-input bg-card px-3 font-normal outline-none focus:ring-2 focus:ring-ring" /></label>))}
      <Button type="submit" disabled={busy} className="h-12 w-full">{ar(busy ? "Updating…" : "Update password")}</Button>
    </form>
  </main>;
}