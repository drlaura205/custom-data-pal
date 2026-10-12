import { ar } from "@/lib/arabic";
import { createFileRoute, Navigate } from "@tanstack/react-router";
import { useAdmin } from "@/context/AdminContext";

export const Route = createFileRoute("/kasongo1/")({
  head: () => ({ meta: [
    { title: ar("Valnix | Admin Console") },
    { name: "description", content: ar("Valnix admin console: manage your employee platform.") },
    { property: "og:title", content: ar("Valnix | Admin Console") },
    { property: "og:description", content: ar("Valnix admin console: manage your employee platform.") },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: AdminIndex });

function AdminIndex() {
  const { isAdmin, checked } = useAdmin();
  if (!checked) return null;
  return <Navigate to={isAdmin ? "/kasongo1/dashboard" : "/kasongo1/login"} />;
}
