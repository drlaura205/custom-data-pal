import { ar } from "@/lib/arabic";
import { Button } from "@/components/ui/button";
import { ReactNode, useEffect, useState } from "react";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { LayoutDashboard, ArrowDownToLine, ArrowUpFromLine, Users, Settings, LogOut, Menu, ShieldCheck } from "lucide-react";
import { useAdmin } from "@/context/AdminContext";

const NAV = [
  { to: "/kasongo1/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/kasongo1/deposits", label: "Deposits", icon: ArrowDownToLine },
  { to: "/kasongo1/withdrawals", label: "Withdrawals", icon: ArrowUpFromLine },
  { to: "/kasongo1/users", label: "Users", icon: Users },
  { to: "/kasongo1/settings", label: "Settings", icon: Settings },
];

export function AdminLayout({ children }: { children: ReactNode }) {
  const { logout, deposits, withdrawals } = useAdmin();
  const nav = useNavigate();
  const path = useRouterState({ select: (r) => r.location.pathname });
  const [open, setOpen] = useState(true);

  const pending = deposits.filter((d) => d.status === "Pending").length + withdrawals.filter((w) => w.status === "Pending").length;

  return (
    <div className="min-h-screen flex bg-secondary text-muted-foreground">
      <aside className={`${open ? "w-60" : "w-16"} transition-all duration-200 border-r border-border bg-secondary/80 backdrop-blur flex flex-col`}>
        <div className="h-16 flex items-center gap-2 px-4 border-b border-border">
          <ShieldCheck className="text-primary shrink-0" size={22} />
          {ar(open && <span className="font-bold tracking-normal">{ar("Valnix Admin")}</span>)}
          <Button variant="ghost" onClick={() => setOpen((v) => !v)} className="ml-auto p-1.5 rounded hover:bg-secondary">
            <Menu size={16} />
          </Button>
        </div>
        <nav className="flex-1 p-2 space-y-1">
          {ar(NAV.map(({ to, label, icon: Icon }) => {
            const active = path === to;
            const showBadge = to === "/kasongo1/dashboard" && pending > 0;
            return (
              <Link
                key={to} to={to}
                className={`relative flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition ${active ? "bg-primary/15 text-primary border border-primary/30" : "text-muted-foreground hover:bg-secondary/70"}`}
              >
                <Icon size={18} className="shrink-0" />
                {ar(open && <span>{ar(label)}</span>)}
                {ar(showBadge && open && (
                  <span className="ml-auto rounded-full bg-destructive text-primary-foreground text-[10px] font-bold px-1.5 py-0.5">{ar(pending)}</span>
                ))}
              </Link>
            );
          }))}
        </nav>
        <Button variant="ghost"
          onClick={async () => { await logout(); nav({ to: "/kasongo1/login" }); }}
          className="m-2 flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-muted-foreground hover:bg-destructive/15 hover:text-destructive transition"
        >
          <LogOut size={18} />
          {ar(open && <span>{ar("Logout")}</span>)}
        </Button>
      </aside>
      <main className="flex-1 overflow-auto">
        <div className="p-6 max-w-[1400px] mx-auto">{ar(children)}</div>
      </main>
    </div>
  );
}

export function AdminGate({ children }: { children: ReactNode }) {
  const { isAdmin, checked } = useAdmin();
  const nav = useNavigate();
  useEffect(() => {
    if (checked && !isAdmin) nav({ to: "/kasongo1/login" });
  }, [isAdmin, checked, nav]);
  if (!isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-secondary text-muted-foreground text-sm">{ar("Checking admin session…")}</div>
    );
  }
  return <AdminLayout>{ar(children)}</AdminLayout>;
}
