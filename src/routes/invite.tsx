import { ar } from "@/lib/arabic";
import { Button } from "@/components/ui/button";
import { createFileRoute, Link } from "@tanstack/react-router";
import { AuthGate } from "@/components/AuthGate";
import { useApp } from "@/context/AppContext";
import { toast } from "sonner";
import { Copy, ChevronLeft } from "@/components/PhotoIcons";
import { QRCodeSVG } from "qrcode.react";
import { useNavigate } from "@tanstack/react-router";

export const Route = createFileRoute("/invite")({
  head: () => ({ meta: [
    { title: ar("Valnix | Invite Friends") },
    { name: "description", content: "Join Valnix with my invitation and start earning with industrial work and team rewards." },
    { property: "og:title", content: ar("Valnix | Invite Friends") },
    { property: "og:description", content: "Join Valnix with my invitation and start earning with industrial work and team rewards." },
    { property: "og:type", content: "website" },
    { property: "og:url", content: "https://valnixq.com/invite" },
    { property: "og:image", content: "https://valnixq.com/og-valnix.jpg" },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: ar("Valnix | Invite Friends") },
    { name: "twitter:description", content: "Join Valnix with my invitation and start earning with industrial work and team rewards." },
    { name: "twitter:image", content: "https://valnixq.com/og-valnix.jpg" },
  ] }),
 
  component: () => (<AuthGate><Invite /></AuthGate>),
});

function Invite() {
  const { user } = useApp();
  const nav = useNavigate();
  const displayCode = user?.myCode || "";
  const origin = typeof window !== "undefined" ? window.location.origin : "";
  const fullLink = `${origin}/register?code=${displayCode}`;
  const shortLink = fullLink.replace(/^https?:\/\//, "");
  const friendName = user?.phone ? user.phone.replace("+591", "").slice(-9) : "";

  const copy = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(ar(`${label} copied`));
    } catch {
      toast.error(ar("Copy failed"));
    }
  };

  if (!user || user.tier === "Intern") {
    return (
      <div className="min-h-screen w-full bg-secondary px-5 pt-4 pb-10">
        <Button variant="ghost" onClick={() => nav({ to: "/account" })} className="text-foreground/90" aria-label={ar("Back")}>
          <ChevronLeft size={28} />
        </Button>
        <div className="mt-32 rounded-3xl bg-card p-6 text-center shadow-xl">
          <p className="text-2xl font-bold text-primary">{ar("Locked")}</p>
          <p className="mt-3 text-sm text-muted-foreground">{ar("Only active members can invite. Buy a machine to unlock your invite link.")}</p>
          <Button className="mt-6 w-full" onClick={() => nav({ to: "/join" })}>{ar("View machines")}</Button>
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen w-full bg-gradient-to-br from-secondary via-secondary to-secondary px-5 pt-4 pb-10"
    >
      <Button variant="ghost" onClick={() => nav({ to: "/account" })} className="text-foreground/90" aria-label={ar("Back")}>
        <ChevronLeft size={28} />
      </Button>

      <div className="mt-32 rounded-3xl bg-secondary/30 backdrop-blur-md p-6 shadow-xl">
        <p className="text-center text-xl font-bold text-primary">{ar("Your best friend")}{ar(friendName)}
        </p>
        <p className="text-center text-lg text-primary">{ar("Invite you to join the Valnix")}</p>

        <div className="mt-6 flex justify-center">
          <div className="rounded-3xl bg-card p-4 shadow-lg">
            <QRCodeSVG value={fullLink} size={180} level="M" />
          </div>
        </div>

        <div className="mt-16 flex items-center justify-center gap-4">
          <p className="text-4xl font-black text-foreground tracking-normal">{ar(displayCode)}</p>
          <Button variant="ghost" onClick={() => copy(displayCode, "Code")} aria-label={ar("Copy code")} className="text-foreground active:scale-90">
            <Copy size={22} />
          </Button>
        </div>

        <div className="mt-10 flex items-center justify-center gap-3">
          <p className="truncate text-sm text-foreground/95">{ar(shortLink)}</p>
          <Button variant="ghost" onClick={() => copy(fullLink, "Link")} aria-label={ar("Copy link")} className="text-foreground active:scale-90 flex-shrink-0">
            <Copy size={18} />
          </Button>
        </div>
      </div>
    </div>
  );
}
