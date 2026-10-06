import { createFileRoute, Navigate } from "@tanstack/react-router";
import { useAdmin } from "@/context/AdminContext";

export const Route = createFileRoute("/kasongo1/")({
  head: () => ({ meta: [
    { title: "Valnix | Admin Console" },
    { name: "description", content: "Valnix admin console: manage your employee platform." },
    { property: "og:title", content: "Valnix | Admin Console" },
    { property: "og:description", content: "Valnix admin console: manage your employee platform." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: AdminIndex });

function AdminIndex() {
  const { isAdmin } = useAdmin();
  return <Navigate to={isAdmin ? "/kasongo1/dashboard" : "/kasongo1/login"} />;
}
