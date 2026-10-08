import { ar } from "@/lib/arabic";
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
    { title: ar("Valnix | Earnings Guide") },
    { name: "description", content: "Compare Valnix machine work earnings, invitation rewards and team work bonuses in USDT." },
    { property: "og:title", content: ar("Valnix | Earnings Guide") },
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
        <div><p className="text-xs font-semibold text-muted-foreground">{ar("VALNIX")}</p><h1 className="mt-1 text-3xl font-bold">{ar("Earnings")}</h1><p className="mt-2 text-sm text-muted-foreground">{ar("Work earnings & team rewards · USDT")}</p></div>
        <img src={logo} alt={ar("Valnix logo")} width={1024} height={1024} className="h-20 w-20 shrink-0 object-contain" />
      </header>

      <section className="py-6" aria-labelledby="machine-earnings">
        <div className="mb-4 flex items-center justify-between gap-3"><h2 id="machine-earnings" className="text-lg font-bold">{ar("Machine earnings")}</h2><Button asChild size="sm" variant="outline"><Link to="/join">{ar("Machines")}<ArrowUpRight size={14} /></Link></Button></div>
        <p className="mb-4 text-sm text-muted-foreground">{ar("Up to")}{ar(DAILY_WORK_LIMIT)}{ar("completed work items per day.")}</p>
        <table className="earnings-table"><caption className="sr-only">{ar("Machine prices and earnings in USDT")}</caption><thead><tr><th scope="col">{ar("Level")}</th><th scope="col">{ar("Price")}</th><th scope="col">{ar("Per work")}</th><th scope="col">{ar("Daily")}</th></tr></thead>
          <tbody>{ar(TIERS.map((tier) => <tr key={tier.name}><th scope="row">{ar(tier.name)}</th><td>{ar(tier.price === 0 ? "Free" : tier.price.toFixed(2))}</td><td>{ar(workRewardLabel(tier))}</td><td className="font-bold">{ar(tier.dailyIncome.toFixed(2))}</td></tr>))}</tbody>
        </table>
        <p className="mt-3 text-xs leading-5 text-muted-foreground">{ar("Intern: 1 day, two $1 tasks ($2 total). Purchased machines: 250 days with three daily runs. Earnings depend on completed work.")}</p>
        <details className="mt-4 border-y border-border py-3">
          <summary className="cursor-pointer text-sm font-semibold">{ar("Monthly & 250-day totals")}</summary>
          <p className="my-3 text-xs leading-5 text-muted-foreground">{ar("Based on completing all daily work for 30 or 250 days; not guaranteed earnings.")}</p>
          <table className="earnings-table"><caption className="sr-only">{ar("Estimated earnings in USDT")}</caption><thead><tr><th scope="col">{ar("Level")}</th><th scope="col">{ar("30 days")}</th><th scope="col">{ar("250 days")}</th></tr></thead><tbody>{ar(paidTiers.map((tier) => <tr key={tier.name}><th scope="row">{ar(tier.name)}</th><td>{ar((tier.dailyIncome * 30).toFixed(2))}</td><td>{ar((tier.dailyIncome * tier.durationDays).toFixed(2))}</td></tr>))}</tbody></table>
        </details>
      </section>

      <section className="border-t border-border py-6" aria-labelledby="invitation-rewards">
        <h2 id="invitation-rewards" className="text-lg font-bold">{ar("Invitation rewards")}</h2>
        <p className="mt-2 mb-4 text-sm leading-6 text-muted-foreground">{ar("A: people you invite. B: their invitees. C: invitees of B.")}</p>
        <table className="earnings-table"><caption className="sr-only">{ar("Invitation rewards by purchased machine level, in USDT")}</caption><thead><tr><th scope="col">{ar("Machine")}</th><th scope="col">{ar("A · 9%")}</th><th scope="col">{ar("B · 3%")}</th><th scope="col">{ar("C · 1%")}</th></tr></thead><tbody>{ar(paidTiers.map((tier) => <tr key={tier.name}><th scope="row">{ar(tier.name)}</th><td>{ar((tier.price * 0.09).toFixed(2))}</td><td>{ar((tier.price * 0.03).toFixed(2))}</td><td>{ar((tier.price * 0.01).toFixed(2))}</td></tr>))}</tbody></table>
        <p className="mt-3 text-xs leading-5 text-muted-foreground">{ar("Calculated from the invited member’s machine purchase price.")}</p>
      </section>

      <section className="border-t border-border py-6" aria-labelledby="team-bonus">
        <h2 id="team-bonus" className="text-lg font-bold">{ar("Team work bonus")}</h2>
        <p className="mt-2 mb-4 text-sm leading-6 text-muted-foreground">{ar("A share of eligible team members’ completed work earnings.")}</p>
        <table className="earnings-table"><caption className="sr-only">{ar("Team work bonus rates")}</caption><thead><tr><th scope="col">{ar("Team level")}</th><th scope="col">{ar("Rate")}</th></tr></thead><tbody>{ar([{level:"A",rate:"9%"},{level:"B",rate:"3%"},{level:"C",rate:"1%"}].map((item) => <tr key={item.level}><th scope="row">{ar("Level")}{ar(item.level)}</th><td className="font-bold">{ar(item.rate)}</td></tr>))}</tbody></table>
        <p className="mt-3 text-xs leading-5 text-muted-foreground">{ar("C1 and above only. Members must be at your machine level or below; Intern work earns no team bonus.")}</p>
        <Button asChild variant="outline" className="mt-5 w-full"><Link to="/team">{ar("Team reports")}<ArrowUpRight size={16} /></Link></Button>
      </section>

      <section className="border-t border-border py-6" aria-labelledby="weekly-salary">
        <h2 id="weekly-salary" className="text-lg font-bold">{ar("Weekly salary")}</h2>
        <p className="mt-2 mb-4 text-sm leading-6 text-muted-foreground">{ar("Grow your team to earn a fixed weekly salary. At least 10 members are required to qualify; A, B and C members are all counted.")}</p>
        <table className="earnings-table"><caption className="sr-only">{ar("Weekly salary by team size, in USDT")}</caption><thead><tr><th scope="col">{ar("Title")}</th><th scope="col">{ar("Team members")}</th><th scope="col">{ar("Weekly salary")}</th></tr></thead><tbody>{ar([
          { title: "Starter", members: "10", salary: "12" },
          { title: "Builder", members: "25", salary: "30" },
          { title: "Leader", members: "50", salary: "60" },
          { title: "Manager", members: "100", salary: "120" },
          { title: "Director", members: "300", salary: "300 + Phone" },
          { title: "Executive", members: "1000", salary: "700 + Television" },
          { title: "President", members: "5000", salary: "2000 + Car" },
        ].map((row) => <tr key={row.title}><th scope="row">{ar(row.title)}</th><td>{ar(row.members)}</td><td className="font-bold">{ar(row.salary)}</td></tr>))}</tbody></table>
        <p className="mt-3 text-xs leading-5 text-muted-foreground">{ar("Salary is paid weekly while your qualified team size stays at the required level.")}</p>
      </section>
    </div>
  );
}
