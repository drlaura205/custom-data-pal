import { ar } from "@/lib/arabic";
import { createFileRoute, Navigate } from "@tanstack/react-router";
import { useApp } from "@/context/AppContext";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: ar("Valnix | Welcome") },
    { name: "description", content: "Valnix is an industrial work and partner earnings company. Complete daily work, grow your team and earn rewards." },
    { property: "og:title", content: ar("Valnix | Welcome") },
    { property: "og:description", content: "Valnix is an industrial work and partner earnings company. Complete daily work, grow your team and earn rewards." },
    { property: "og:type", content: "website" },
    { property: "og:url", content: "https://valnixq.com/" },
    { property: "og:image", content: "https://valnixq.com/og-valnix.jpg" },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: ar("Valnix | Welcome") },
    { name: "twitter:description", content: "Valnix is an industrial work and partner earnings company. Complete daily work, grow your team and earn rewards." },
    { name: "twitter:image", content: "https://valnixq.com/og-valnix.jpg" },
  ] }),
 
  component: Index,
});

function Index() {
  const { isAuthed } = useApp();
  return <Navigate to={isAuthed ? "/home" : "/login"} />;
}
