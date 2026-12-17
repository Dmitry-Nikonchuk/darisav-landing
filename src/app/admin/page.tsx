import { headers } from "next/headers";
import { getAdminSession } from "@/lib/admin-auth";
import AdminShell from "./admin-shell";
import "./admin.css";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const incoming = await headers();
  const request = new Request("http://localhost/admin", {
    headers: { cookie: incoming.get("cookie") ?? "" },
  });
  const admin = getAdminSession(request);

  if (admin) return <AdminShell />;
  return <main className="admin-login"><h1>Панель администратора</h1><p>Для доступа войдите через Telegram с учётной записью администратора.</p><a href="/api/auth/telegram/start?returnTo=admin">Войти через Telegram</a></main>;
}
