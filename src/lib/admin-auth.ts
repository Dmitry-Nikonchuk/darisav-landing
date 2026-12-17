import { getTelegramSession } from "@/lib/telegram-auth";

export function getAdminSession(request: Request) {
  const session = getTelegramSession(request);
  if (!session) return null;
  const allowed = (process.env.ADMIN_TELEGRAM_IDS ?? "")
    .split(",")
    .map((id) => id.trim())
    .filter((id) => /^\d+$/.test(id));
  return allowed.includes(session.telegramUserId) ? session : null;
}
