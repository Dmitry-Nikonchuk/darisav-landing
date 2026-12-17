import { getAdminSession } from "@/lib/admin-auth";
import { browContentSchema, defaultBrowContent } from "@/lib/brow-content";
import { getPrisma } from "@/lib/prisma";
import { isSameOriginRequest } from "@/lib/security";
export const dynamic = "force-dynamic";
export async function GET() {
  try { const row = await getPrisma().siteContent.findUnique({ where: { section: "brow" } }); const parsed = browContentSchema.safeParse(row?.value); return Response.json(parsed.success ? parsed.data : defaultBrowContent, { headers: { "Cache-Control": "no-store" } }); }
  catch { return Response.json({ error: "Не удалось загрузить курс." }, { status: 503 }); }
}
export async function PUT(request: Request) {
  if (!isSameOriginRequest(request) || !getAdminSession(request)) return Response.json({ error: "Нет доступа." }, { status: 403 });
  try { const parsed = browContentSchema.safeParse(await request.json()); if (!parsed.success) return Response.json({ error: "Проверьте название, ссылку и поля курса." }, { status: 400 }); await getPrisma().siteContent.upsert({ where: { section: "brow" }, create: { section: "brow", value: parsed.data }, update: { value: parsed.data } }); return Response.json({ ok: true }); }
  catch { return Response.json({ error: "Не удалось сохранить курс." }, { status: 503 }); }
}
