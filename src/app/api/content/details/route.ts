import { getAdminSession } from "@/lib/admin-auth";
import { getPrisma } from "@/lib/prisma";
import { isSameOriginRequest } from "@/lib/security";
import { siteDetailsSchema } from "@/lib/site-details";
import { getSiteDetails } from "@/lib/site-details-server";

export const dynamic = "force-dynamic";
export async function GET() {
  try { return Response.json(await getSiteDetails(), { headers: { "Cache-Control": "no-store" } }); }
  catch { return Response.json({ error: "Не удалось загрузить данные." }, { status: 503 }); }
}
export async function PUT(request: Request) {
  if (!isSameOriginRequest(request) || !getAdminSession(request)) return Response.json({ error: "Нет доступа." }, { status: 403 });
  try {
    const result = siteDetailsSchema.safeParse(await request.json());
    if (!result.success) return Response.json({ error: "Проверьте заполнение полей, телефон, почту и ссылки HTTPS." }, { status: 400 });
    await getPrisma().siteContent.upsert({ where: { section: "details" }, create: { section: "details", value: result.data }, update: { value: result.data } });
    return Response.json({ ok: true });
  } catch { return Response.json({ error: "Не удалось сохранить данные." }, { status: 503 }); }
}
