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
    { title: "Valnix | Invite Friends" },
    { name: "description", content: "Valnix invite friends: access your employee account, work items and earnings." },
    { property: "og:title", content: "Valnix | Invite Friends" },
    { property: "og:description", content: "Valnix invite friends: access your employee account, work items and earnings." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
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
      toast.success(`${label} copied`);
    } catch {
      toast.error("Copy failed");
    }
  };

  return (
    <div
      className="min-h-screen w-full bg-gradient-to-br from-secondary via-secondary to-secondary px-5 pt-4 pb-10"
    >
      <Button variant="ghost" onClick={() => nav({ to: "/account" })} className="text-foreground/90" aria-label="Back">
        <ChevronLeft size={28} />
      </Button>

      <div className="mt-32 rounded-3xl bg-secondary/30 backdrop-blur-md p-6 shadow-xl">
        <p className="text-center text-xl font-bold text-primary">
          Your best friend{friendName}
        </p>
        <p className="text-center text-lg text-primary">
          Invite you to join the Valnix
        </p>

        <div className="mt-6 flex justify-center">
          <div className="rounded-3xl bg-card p-4 shadow-lg">
            <QRCodeSVG value={fullLink} size={180} level="M" />
          </div>
        </div>

        <div className="mt-16 flex items-center justify-center gap-4">
          <p className="text-4xl font-black text-foreground tracking-normal">{displayCode}</p>
          <Button variant="ghost" onClick={() => copy(displayCode, "Code")} aria-label="Copy code" className="text-foreground active:scale-90">
            <Copy size={22} />
          </Button>
        </div>

        <div className="mt-10 flex items-center justify-center gap-3">
          <p className="truncate text-sm text-foreground/95">{shortLink}</p>
          <Button variant="ghost" onClick={() => copy(fullLink, "Link")} aria-label="Copy link" className="text-foreground active:scale-90 flex-shrink-0">
            <Copy size={18} />
          </Button>
        </div>
      </div>
    </div>
  );
}
