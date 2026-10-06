import { createFileRoute, Link } from "@tanstack/react-router";
import { MobileShell } from "@/components/MobileShell";
import { AuthGate } from "@/components/AuthGate";
import { CompanyPhotoSlider } from "@/components/CompanyPhotoSlider";
import { LiveMembershipList } from "@/components/LiveMembershipList";
import { TIERS, useApp } from "@/context/AppContext";
import { Building2, Wallet, Banknote, Users, Bell, Headphones, ArrowUpRight, ChevronRight, ListChecks, Play, CircleDollarSign } from "@/components/PhotoIcons";
import logo from "@/assets/valnix-logo.svg";
import { useLang } from "@/context/LanguageContext";
import { LanguageMenu } from "@/components/LanguageMenu";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/home")({
  head: () => ({ meta: [
    { title: "Valnix | Employee Home" },
    { name: "description", content: "Your Valnix employee home: daily work, team income, announcements and wallet shortcuts." },
    { property: "og:title", content: "Valnix | Employee Home" },
    { property: "og:description", content: "Daily work, team income and employee updates in one place." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: () => <AuthGate><MobileShell homeStyle><Home /></MobileShell></AuthGate>,
});

function Home() {
  const { user } = useApp();
  const { t } = useLang();
  if (!user) return null;
  const tier = TIERS.find((item) => item.name === user.tier);
  const today = new Date().toISOString().slice(0, 10);
  const completed = user.lastTaskDate === today ? user.tasksCompletedToday : 0;

  return (
    <div className="home-content px-4 pb-5">
      <header className="home-header sticky top-0 z-30 bg-background flex items-center justify-between gap-2 py-5">
        <Link to="/home" className="flex min-w-0 items-center gap-2.5">
          <span className="home-logo flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg p-0">
            <img src={logo} alt="Valnix" className="h-full w-full object-contain" />
          </span>
          <span className="min-w-0"><span className="block text-2xl font-bold">Valnix</span><span className="block text-xs text-muted-foreground">Partner Ecosystem</span></span>
        </Link>
        <div className="flex shrink-0 items-center gap-0.5">
          <LanguageMenu variant="icon" className="home-language" />
          <Button asChild variant="ghost" size="icon" title="Online service"><a href="https://t.me/gicsupp" target="_blank" rel="noopener noreferrer" aria-label="Online service"><Headphones /></a></Button>
          <Button asChild variant="ghost" size="icon" title="Announcements"><a href="#/home" onClick={(event) => { event.preventDefault(); document.getElementById("home-announcements")?.scrollIntoView({ behavior: "smooth" }); }} aria-label="Announcements"><Bell /></a></Button>
        </div>
      </header>

      <CompanyPhotoSlider collage />

      <div className="home-shortcuts grid grid-cols-4 gap-2 py-6">
        <Shortcut to="/recharge" icon={Wallet} label={t("recharge")} />
        <Shortcut to="/invite" icon={Users} label={t("invite_friends")} />
        <Shortcut to="/company-profile" icon={Building2} label={t("company_profile")} />
        <Shortcut to="/withdraw" icon={Banknote} label={t("withdrawal")} />
      </div>

      <section id="home-announcements" className="home-announcements flex items-center gap-3 rounded-lg bg-card/85 px-3 py-4">
        <Bell size={23} className="shrink-0 text-foreground" />
        <div className="min-w-0 flex-1">
          <h2 className="text-base font-semibold">Announcements</h2>
          <div className="mt-1 overflow-hidden">
            <div className="home-marquee flex w-max text-xs text-muted-foreground">
              {[0, 1].map((copy) => <span key={copy} className="pr-10" aria-hidden={copy === 1}>Congratulations to member ****1082 for recommending S1 and receiving 1.5U invitation reward.</span>)}
            </div>
          </div>
        </div>
        <Bell size={15} className="shrink-0 text-primary" />
      </section>

      <section className="home-work-grid mt-4 grid grid-cols-2 gap-3">
        <Link to="/job" className="home-start relative flex min-h-48 flex-col overflow-hidden rounded-lg p-4 text-primary-foreground">
          <div className="flex items-center justify-between gap-1"><h2 className="text-xl font-bold">Start work</h2><ArrowUpRight size={18} /></div>
          <p className="mt-2 text-sm text-primary-foreground/85">Daily earnings</p>
          <p className="mt-1 text-lg font-semibold">{(tier?.dailyIncome ?? 0).toFixed(2)} USDT</p>
          <span className="relative z-10 mt-auto flex h-10 w-28 items-center justify-center gap-1.5 rounded-md bg-card text-primary text-sm font-semibold"><Play size={12} />Start now</span>
          <ListChecks className="home-work-watermark" aria-hidden="true" />
        </Link>
        <div className="grid grid-rows-2 gap-3">
          <Link to="/job" className="flex flex-col justify-center rounded-lg bg-card/85 p-4">
            <h2 className="text-base font-semibold">Daily work</h2>
            <p className="mt-3 flex items-center gap-2 text-lg text-muted-foreground"><ListChecks size={21} className="text-primary" />{completed}/{tier?.tasksPerDay ?? "0"}</p>
          </Link>
          <Link to="/team" className="flex flex-col justify-center rounded-lg bg-card/85 p-4">
            <h2 className="flex items-center gap-1 text-base font-semibold">Team income <ChevronRight size={14} /></h2>
            <p className="mt-3 flex flex-wrap items-center gap-1.5 text-base text-muted-foreground"><CircleDollarSign size={21} className="text-primary" />{user.referralRewards.toFixed(2)} USDT</p>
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
    <span className="text-xs font-semibold leading-4">{label}</span>
  </Link>;
}
