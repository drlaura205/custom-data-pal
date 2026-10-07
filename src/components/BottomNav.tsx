import { ar } from "@/lib/arabic";
import { Link, useLocation } from "@tanstack/react-router";
import { Home, LayoutGrid, Factory, TrendingUp, User } from "@/components/PhotoIcons";

const items = [
  { to: "/home", label: "Home", icon: Home },
  { to: "/job", label: "Work", icon: LayoutGrid },
  { to: "/join", label: "Join", icon: Factory },
  { to: "/profit", label: "Earnings", icon: TrendingUp },
  { to: "/account", label: "My", icon: User },
] as const;

export function BottomNav({ homeStyle = false }: { homeStyle?: boolean }) {
  const loc = useLocation();
  return (
    <nav className={`fixed bottom-0 left-1/2 z-40 w-full max-w-md -translate-x-1/2 border-t border-border bg-card/95 backdrop-blur-md shadow-card ${homeStyle ? "home-bottom-nav" : ""}`}>
      <ul className="grid grid-cols-5">
        {ar(items.map(({ to, label, icon: Icon }) => {
          const active = loc.pathname === to;
          return (
            <li key={to}>
              <Link
                to={to}
                className="flex flex-col items-center justify-center gap-0.5 py-2.5 transition-colors"
              >
                <Icon
                  size={22}
                  className={active ? "text-primary" : "text-muted-foreground"}
                  strokeWidth={active ? 2.5 : 2}
                />
                <span
                  className={`text-[11px] font-medium ${
                    active ? "text-primary" : "text-muted-foreground"
                  }`}
                >
                  {ar(label)}
                </span>
              </Link>
            </li>
          );
        }))}
      </ul>
    </nav>
  );
}
