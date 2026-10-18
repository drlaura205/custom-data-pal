import { ar } from "@/lib/arabic";
import { createFileRoute, Link } from "@tanstack/react-router";
import { MobileShell } from "@/components/MobileShell";
import { AuthGate } from "@/components/AuthGate";
import { CompanyPhotoSlider } from "@/components/CompanyPhotoSlider";
import { LiveMembershipList } from "@/components/LiveMembershipList";
import { TIERS, useApp } from "@/context/AppContext";
import { Building2, Wallet, Banknote, Users, Bell, Headphones, ArrowUpRight, ListChecks, Play } from "@/components/PhotoIcons";
import logo from "@/assets/valnix-logo-3d-ribbon.png";
import { useLang } from "@/context/LanguageContext";
import { LanguageMenu } from "@/components/LanguageMenu";
import { Button } from "@/components/ui/button";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/context/ThemeContext";
import { getCompletedDailyWork } from "@/lib/equipment";

export const Route = createFileRoute("/home")({
  head: () => ({ meta: [
    { title: ar("Valnix | Employee Home") },
    { name: "description", content: "Your Valnix employee home: daily work, team income, announcements and wallet shortcuts." },
    { property: "og:title", content: ar("Valnix | Employee Home") },
    { property: "og:description", content: "Daily work, team income and employee updates in one place." },
    { property: "og:type", content: "website" },
    { property: "og:url", content: "https://valnixq.com/home" },
    { property: "og:image", content: "https://valnixq.com/og-valnix.jpg" },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: ar("Valnix | Employee Home") },
    { name: "twitter:description", content: "Daily work, team income and employee updates in one place." },
    { name: "twitter:image", content: "https://valnixq.com/og-valnix.jpg" },
  ] }),
  component: () => <AuthGate><MobileShell homeStyle><Home /></MobileShell></AuthGate>,
});

function Home() {
  const { user } = useApp();
  const { t } = useLang();
  const { theme, toggleTheme } = useTheme();
  if (!user) return null;
  const tier = TIERS.find((item) => item.name === user.tier);
  const today = new Date().toISOString().slice(0, 10);
  const completed = Math.min(Number(tier?.tasksPerDay ?? 0), getCompletedDailyWork(user.lastTaskDate, user.tasksCompletedToday, today));

  return (
    <div className="home-content px-4 pb-5">
      <header className="home-header sticky top-0 z-30 bg-background flex items-center justify-between gap-2 py-5">
        <Link to="/home" className="flex min-w-0 items-center gap-2.5">
          <span className="home-logo flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg p-0">
            <img src={logo} alt={ar("Valnix")} width={1024} height={1024} className="h-full w-full object-contain" />
          </span>
          <span className="min-w-0"><span className="block text-2xl font-bold">{ar("Valnix")}</span><span className="block text-xs text-muted-foreground">{ar("Partner Ecosystem")}</span></span>
        </Link>
        <div className="flex shrink-0 items-center gap-0.5">
          <LanguageMenu variant="icon" className="home-language" />
          <Button asChild variant="ghost" size="icon" title={ar("Online service")}><a href="https://t.me/camilavalnix" target="_blank" rel="noopener noreferrer" aria-label={ar("Online service")}><Headphones /></a></Button>
          <Button variant="ghost" size="icon" onClick={toggleTheme} title={ar(theme === "light" ? "Switch to dark mode" : "Switch to light mode")} aria-label={ar(theme === "light" ? "Switch to dark mode" : "Switch to light mode")}>
            {theme === "light" ? <Moon /> : <Sun />}
          </Button>
        </div>
      </header>

      <CompanyPhotoSlider collage />

      <div className="home-shortcuts grid grid-cols-4 gap-2 py-6">
        <Shortcut to="/recharge" icon={Wallet} label={ar(t("recharge"))} />
        <Shortcut to="/invite" icon={Users} label={ar(t("invite_friends"))} />
        <Shortcut to="/company-profile" icon={Building2} label={ar(t("company_profile"))} />
        <Shortcut to="/withdraw" icon={Banknote} label={ar(t("withdrawal"))} />
      </div>

      <section id="home-announcements" className="home-announcements flex items-center gap-3 rounded-lg bg-card/85 px-3 py-4">
        <Bell size={23} className="shrink-0 text-foreground" />
        <div className="min-w-0 flex-1">
          <h2 className="text-base font-semibold">{ar("Announcements")}</h2>
          <div className="mt-1 overflow-hidden">
            <div className="home-marquee flex w-max text-xs text-muted-foreground">
              {ar([0, 1].map((copy) => <span key={copy} className="pr-10" aria-hidden={copy === 1}>{ar("Congratulations to member ****1082 for recommending S1 and receiving 1.5U invitation reward.")}</span>))}
            </div>
          </div>
        </div>
        <Bell size={15} className="shrink-0 text-primary" />
      </section>

      <section className="home-work-grid mt-4 grid grid-cols-2 gap-3">
        <Link to="/job" className="home-start relative flex min-h-48 flex-col overflow-hidden rounded-lg p-4 text-primary-foreground">
          <div className="flex items-center justify-between gap-1"><h2 className="text-xl font-bold">{ar("Start work")}</h2><ArrowUpRight size={18} /></div>
          <p className="mt-2 text-sm text-primary-foreground/85">{ar("Daily earnings")}</p>
          <p className="mt-1 text-lg font-semibold">{ar((tier?.dailyIncome ?? 0).toFixed(2))}{ar("USDT")}</p>
          <span className="relative z-10 mt-auto flex h-10 w-28 items-center justify-center gap-1.5 rounded-md bg-card text-primary text-sm font-semibold"><Play size={12} />{ar("Start now")}</span>
          <ListChecks className="home-work-watermark" aria-hidden="true" />
        </Link>
        <div className="grid grid-rows-1 gap-3">
          <Link to="/job" className="flex flex-col justify-center rounded-lg bg-card p-4 text-card-foreground">
            <h2 className="text-base font-semibold">{ar("Daily work")}</h2>
            <p className="mt-3 flex items-center gap-2 text-lg text-muted-foreground"><ListChecks size={21} className="text-primary" />{ar(completed)}/{ar(tier?.tasksPerDay ?? "0")}</p>
          </Link>
        </div>
      </section>
      <div className="home-members"><LiveMembershipList /></div>
    </div>
  );
}

function Shortcut({ to, icon: Icon, label }: { to: "/recharge" | "/invite" | "/company-profile" | "/withdraw"; icon: typeof Wallet; label: string }) {
  return <Link to={to} className="flex flex-col items-center gap-2 text-center transition-transform active:scale-95">
    <span className="home-shortcut-icon flex h-14 w-14 items-center justify-center rounded-lg text-primary-foreground"><Icon size={31} strokeWidth={1.8} /></span>
    <span className="text-xs font-semibold leading-4">{ar(label)}</span>
  </Link>;
}
