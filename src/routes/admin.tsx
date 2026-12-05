import { createFileRoute, redirect } from "@tanstack/react-router";
import { authSession } from "@/lib/auth";
import { AdminPage } from "@/pages/Admin/AdminPage";

export const Route = createFileRoute("/admin")({
  beforeLoad: () => {
    if (!authSession.isAuthenticated()) throw redirect({ to: "/login" });
    if (authSession.getUser()?.role !== "admin") throw redirect({ to: "/" });
  },
  head: () => ({ meta: [{ title: "Administração — Evolua" }] }),
  component: AdminPage,
});
