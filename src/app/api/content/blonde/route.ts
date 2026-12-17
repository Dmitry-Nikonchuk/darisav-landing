import { getAdminSession } from "@/lib/admin-auth";
import { blondeContentSchema } from "@/lib/blonde-content";
import { getBlondeContent } from "@/lib/blonde-content-server";
import { getPrisma } from "@/lib/prisma";
import { isSameOriginRequest } from "@/lib/security";
import { getWebPayCurrency } from "@/lib/webpay";
export const dynamic = "force-dynamic";
export async function GET() {
  try { const content = await getBlondeContent(); let currency: string | null = null; try { currency = getWebPayCurrency(); } catch { /* Payment currency is not configured. */ } return Response.json({ ...content, currency }, { headers: { "Cache-Control": "no-store" } }); }
  catch { return Response.json({ error: "Не удалось загрузить курс." }, { status: 503 }); }
}
export async function PUT(request: Request) {
  if (!isSameOriginRequest(request) || !getAdminSession(request)) return Response.json({ error: "Нет доступа." }, { status: 403 });
  try { const parsed = blondeContentSchema.safeParse(await request.json()); if (!parsed.success) return Response.json({ error: "Проверьте содержимое курса." }, { status: 400 }); await getPrisma().siteContent.upsert({ where: { section: "blonde" }, create: { section: "blonde", value: parsed.data }, update: { value: parsed.data } }); return Response.json({ ok: true }); }
  catch { return Response.json({ error: "Не удалось сохранить курс." }, { status: 503 }); }
}
