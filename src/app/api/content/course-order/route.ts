import { z } from "zod";
import { getAdminSession } from "@/lib/admin-auth";
import { getPrisma } from "@/lib/prisma";
import { isSameOriginRequest } from "@/lib/security";

export const dynamic = "force-dynamic";
const schema = z.array(z.union([z.literal("blonde"), z.literal("base"), z.uuid()])).max(102).refine((value) => new Set(value).size === value.length && value.includes("blonde") && value.includes("base"));
export async function GET() {
  try { const row = await getPrisma().siteContent.findUnique({ where: { section: "course-order" } }); const parsed = schema.safeParse(row?.value); return Response.json(parsed.success ? parsed.data : ["blonde", "base"], { headers: { "Cache-Control": "no-store" } }); }
  catch { return Response.json({ error: "Не удалось загрузить порядок курсов." }, { status: 503 }); }
}
export async function PUT(request: Request) {
  if (!isSameOriginRequest(request) || !getAdminSession(request)) return Response.json({ error: "Нет доступа." }, { status: 403 });
  try { const parsed = schema.safeParse(await request.json()); if (!parsed.success) return Response.json({ error: "Проверьте порядок курсов." }, { status: 400 }); await getPrisma().siteContent.upsert({ where: { section: "course-order" }, create: { section: "course-order", value: parsed.data }, update: { value: parsed.data } }); return Response.json({ ok: true }); }
  catch { return Response.json({ error: "Не удалось сохранить порядок курсов." }, { status: 503 }); }
}
