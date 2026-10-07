import { createFileRoute, Link } from "@tanstack/react-router";
import { MobileShell } from "@/components/MobileShell";
import { AuthGate } from "@/components/AuthGate";
import { TIERS, DAILY_WORK_LIMIT } from "@/context/AppContext";
import { Button } from "@/components/ui/button";
import { ArrowUpRight } from "@/components/PhotoIcons";
import logo from "@/assets/valnix-logo-3d-ribbon.png";
import { workRewardLabel } from "@/lib/equipment";

export const Route = createFileRoute("/profit")({
  head: () => ({ meta: [
    { title: "Valnix | Earnings Guide" },
    { name: "description", content: "Compare Valnix machine work earnings, invitation rewards and team work bonuses in USDT." },
    { property: "og:title", content: "Valnix | Earnings Guide" },
    { property: "og:description", content: "Machine earnings, invitation rewards and team work bonus rates, clearly organized." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: () => <AuthGate><MobileShell><Earnings /></MobileShell></AuthGate>,
});

function Earnings() {
  const paidTiers = TIERS.filter((tier) => tier.name !== "Intern");
  return (
    <div className="earnings-page px-4 pb-8">
      <header className="flex items-center justify-between gap-4 border-b border-border py-6">
        <div><p className="text-xs font-semibold text-muted-foreground">VALNIX</p><h1 className="mt-1 text-3xl font-bold">Earnings</h1><p className="mt-2 text-sm text-muted-foreground">Work earnings & team rewards · USDT</p></div>
        <img src={logo} alt="Valnix logo" width={1024} height={1024} className="h-20 w-20 shrink-0 object-contain" />
      </header>

      <section className="py-6" aria-labelledby="machine-earnings">
        <div className="mb-4 flex items-center justify-between gap-3"><h2 id="machine-earnings" className="text-lg font-bold">Machine earnings</h2><Button asChild size="sm" variant="outline"><Link to="/join">Machines<ArrowUpRight size={14} /></Link></Button></div>
        <p className="mb-4 text-sm text-muted-foreground">Up to {DAILY_WORK_LIMIT} completed work items per day.</p>
        <table className="earnings-table"><caption className="sr-only">Machine prices and earnings in USDT</caption><thead><tr><th scope="col">Level</th><th scope="col">Price</th><th scope="col">Per work</th><th scope="col">Daily</th></tr></thead>
          <tbody>{TIERS.map((tier) => <tr key={tier.name}><th scope="row">{tier.name}</th><td>{tier.price === 0 ? "Free" : tier.price.toFixed(2)}</td><td>{workRewardLabel(tier)}</td><td className="font-bold">{tier.dailyIncome.toFixed(2)}</td></tr>)}</tbody>
        </table>
        <p className="mt-3 text-xs leading-5 text-muted-foreground">Intern trial: 2 days. Purchased machines: 250 days. Three runs add up to the daily amount shown. Earnings depend on completed work.</p>
        <details className="mt-4 border-y border-border py-3">
          <summary className="cursor-pointer text-sm font-semibold">Monthly & 250-day totals</summary>
          <p className="my-3 text-xs leading-5 text-muted-foreground">Based on completing all daily work for 30 or 250 days; not guaranteed earnings.</p>
          <table className="earnings-table"><caption className="sr-only">Estimated earnings in USDT</caption><thead><tr><th scope="col">Level</th><th scope="col">30 days</th><th scope="col">250 days</th></tr></thead><tbody>{paidTiers.map((tier) => <tr key={tier.name}><th scope="row">{tier.name}</th><td>{(tier.dailyIncome * 30).toFixed(2)}</td><td>{(tier.dailyIncome * tier.durationDays).toFixed(2)}</td></tr>)}</tbody></table>
        </details>
      </section>

      <section className="border-t border-border py-6" aria-labelledby="invitation-rewards">
        <h2 id="invitation-rewards" className="text-lg font-bold">Invitation rewards</h2>
        <p className="mt-2 mb-4 text-sm leading-6 text-muted-foreground">A: people you invite. B: their invitees. C: invitees of B.</p>
        <table className="earnings-table"><caption className="sr-only">Invitation rewards by purchased machine level, in USDT</caption><thead><tr><th scope="col">Machine</th><th scope="col">A · 5%</th><th scope="col">B · 3%</th><th scope="col">C · 1%</th></tr></thead><tbody>{paidTiers.map((tier) => <tr key={tier.name}><th scope="row">{tier.name}</th><td>{(tier.price * 0.05).toFixed(2)}</td><td>{(tier.price * 0.03).toFixed(2)}</td><td>{(tier.price * 0.01).toFixed(2)}</td></tr>)}</tbody></table>
        <p className="mt-3 text-xs leading-5 text-muted-foreground">Calculated from the invited member’s machine purchase price.</p>
      </section>

      <section className="border-t border-border py-6" aria-labelledby="team-bonus">
        <h2 id="team-bonus" className="text-lg font-bold">Team work bonus</h2>
        <p className="mt-2 mb-4 text-sm leading-6 text-muted-foreground">A share of eligible team members’ completed work earnings.</p>
        <table className="earnings-table"><caption className="sr-only">Team work bonus rates</caption><thead><tr><th scope="col">Team level</th><th scope="col">Rate</th></tr></thead><tbody>{[{level:"A",rate:"5%"},{level:"B",rate:"3%"},{level:"C",rate:"1%"}].map((item) => <tr key={item.level}><th scope="row">Level {item.level}</th><td className="font-bold">{item.rate}</td></tr>)}</tbody></table>
        <p className="mt-3 text-xs leading-5 text-muted-foreground">C1 and above only. Members must be at your machine level or below; Intern work earns no team bonus.</p>
        <Button asChild variant="outline" className="mt-5 w-full"><Link to="/team">Team reports<ArrowUpRight size={16} /></Link></Button>
      </section>
    </div>
  );
}
