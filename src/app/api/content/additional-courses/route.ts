import { getAdminSession } from "@/lib/admin-auth";
import { additionalCoursesSchema } from "@/lib/additional-courses";
import { getPrisma } from "@/lib/prisma";
import { isSameOriginRequest } from "@/lib/security";

export const dynamic = "force-dynamic";
export async function GET(request: Request) {
  try {
    const row = await getPrisma().siteContent.findUnique({ where: { section: "additional-courses" } });
    const parsed = additionalCoursesSchema.safeParse(row?.value);
    const courses = parsed.success ? parsed.data : [];
    return Response.json(getAdminSession(request) ? courses : courses.filter((course) => course.published), { headers: { "Cache-Control": "no-store" } });
  } catch { return Response.json({ error: "Не удалось загрузить курсы." }, { status: 503 }); }
}
export async function PUT(request: Request) {
  if (!isSameOriginRequest(request) || !getAdminSession(request)) return Response.json({ error: "Нет доступа." }, { status: 403 });
  try {
    const parsed = additionalCoursesSchema.safeParse(await request.json());
    if (!parsed.success) return Response.json({ error: "Укажите название и проверьте ссылку HTTPS." }, { status: 400 });
    await getPrisma().siteContent.upsert({ where: { section: "additional-courses" }, create: { section: "additional-courses", value: parsed.data }, update: { value: parsed.data } });
    return Response.json({ ok: true });
  } catch { return Response.json({ error: "Не удалось сохранить курсы." }, { status: 503 }); }
}
