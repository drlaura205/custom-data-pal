import { Button } from "@/components/ui/button";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { ShieldCheck } from "lucide-react";
import { useAdmin } from "@/context/AdminContext";
import { toast } from "sonner";

export const Route = createFileRoute("/kasongo1/login")({
  head: () => ({ meta: [
    { title: "Valnix | Admin Sign In" },
    { name: "description", content: "Valnix admin sign in: manage your employee platform." },
    { property: "og:title", content: "Valnix | Admin Sign In" },
    { property: "og:description", content: "Valnix admin sign in: manage your employee platform." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: AdminLogin });

function AdminLogin() {
  const { login } = useAdmin();
  const nav = useNavigate();
  const [u, setU] = useState("");
  const [p, setP] = useState("");

  const [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const ok = await login(u, p);
      if (ok) {
        toast.success("Welcome, Admin");
        nav({ to: "/kasongo1/dashboard" });
      } else toast.error("Invalid credentials");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <form onSubmit={submit} className="w-full max-w-sm rounded-2xl border border-border bg-secondary/80 p-8 shadow-2xl">
        <div className="flex flex-col items-center text-center mb-6">
          <div className="h-14 w-14 rounded-xl bg-primary/15 border border-primary/30 flex items-center justify-center mb-3">
            <ShieldCheck className="text-primary" size={26} />
          </div>
          <h1 className="text-xl font-bold text-muted-foreground">Valnix Admin Console</h1>
          <p className="text-xs text-muted-foreground mt-1">Authorized personnel only</p>
        </div>
        <div className="space-y-3">
          <input value={u} onChange={(e) => setU(e.target.value)} placeholder="Username" autoComplete="username"
            className="w-full rounded-lg bg-secondary/60 border border-border px-4 py-2.5 text-sm text-muted-foreground placeholder:text-muted-foreground outline-none focus:border-primary" />
          <input value={p} onChange={(e) => setP(e.target.value)} type="password" placeholder="Password" autoComplete="current-password"
            className="w-full rounded-lg bg-secondary/60 border border-border px-4 py-2.5 text-sm text-muted-foreground placeholder:text-muted-foreground outline-none focus:border-primary" />
          <Button variant="ghost" disabled={busy} className="w-full rounded-lg bg-gradient-to-r from-primary to-primary py-2.5 text-sm font-bold text-primary-foreground shadow-lg active:scale-[0.98] transition disabled:opacity-50">
            {busy ? "Signing in…" : "Sign in"}
          </Button>
        </div>
        <p className="mt-6 text-[11px] text-center text-muted-foreground">Authorized personnel only.</p>
      </form>
    </div>
  );
}
