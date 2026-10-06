import { createFileRoute, Navigate } from "@tanstack/react-router";
import { useApp } from "@/context/AppContext";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "GIC | Welcome" },
    { name: "description", content: "GIC welcome: access your employee account, tasks and earnings." },
    { property: "og:title", content: "GIC | Welcome" },
    { property: "og:description", content: "GIC welcome: access your employee account, tasks and earnings." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
 
  component: Index,
});

function Index() {
  const { isAuthed } = useApp();
  return <Navigate to={isAuthed ? "/home" : "/login"} />;
}
