import { getAdminSession } from "@/lib/admin-auth";
import { getPrisma } from "@/lib/prisma";
import { isSameOriginRequest } from "@/lib/security";
import { copyGroups, siteCopySchema } from "@/lib/site-copy";
import { getSiteCopy } from "@/lib/site-copy-server";
export const dynamic = "force-dynamic";
export async function GET() {
  try {
    return Response.json(await getSiteCopy(), { headers: { "Cache-Control": "no-store" } });
  }
  catch { return Response.json({ error: "Не удалось загрузить тексты." }, { status: 503 }); }
}
export async function PUT(request: Request) {
  if (!isSameOriginRequest(request) || !getAdminSession(request)) return Response.json({ error: "Нет доступа." }, { status: 403 });
  try {
    const body = await request.json() as { group?: string; values?: unknown };
    if (!body.group || !Object.prototype.hasOwnProperty.call(copyGroups, body.group)) return Response.json({ error: "Неизвестный раздел." }, { status: 400 });
    const parsed = siteCopySchema.safeParse(body.values);
    if (!parsed.success) return Response.json({ error: "Проверьте содержимое полей." }, { status: 400 });
    const keys = copyGroups[body.group as keyof typeof copyGroups];
    const value = Object.fromEntries(keys.map((key) => [key, parsed.data[key]]));
    const section = `copy:${body.group}`;
    await getPrisma().siteContent.upsert({ where: { section }, create: { section, value }, update: { value } });
    return Response.json({ ok: true });
  }
  catch { return Response.json({ error: "Не удалось сохранить тексты." }, { status: 503 }); }
}
