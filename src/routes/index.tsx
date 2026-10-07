import { ar } from "@/lib/arabic";
import { createFileRoute, Navigate } from "@tanstack/react-router";
import { useApp } from "@/context/AppContext";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: ar("Valnix | Welcome") },
    { name: "description", content: ar("Valnix welcome: access your employee account, work items and earnings.") },
    { property: "og:title", content: ar("Valnix | Welcome") },
    { property: "og:description", content: ar("Valnix welcome: access your employee account, work items and earnings.") },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
 
  component: Index,
});

function Index() {
  const { isAuthed } = useApp();
  return <Navigate to={isAuthed ? "/home" : "/login"} />;
}
