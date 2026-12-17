import { getAdminSession } from "@/lib/admin-auth";
import { additionalCoursesSchema, assignCourseSlugs } from "@/lib/additional-courses";
import { getPrisma } from "@/lib/prisma";
import { isSameOriginRequest } from "@/lib/security";

export const dynamic = "force-dynamic";
export async function GET(request: Request) {
  try {
    const row = await getPrisma().siteContent.findUnique({ where: { section: "additional-courses" } });
    const parsed = additionalCoursesSchema.safeParse(row?.value);
    const courses = parsed.success ? assignCourseSlugs(parsed.data) : [];
    return Response.json(getAdminSession(request) ? courses : courses.filter((course) => course.published), { headers: { "Cache-Control": "no-store" } });
  } catch { return Response.json({ error: "Не удалось загрузить курсы." }, { status: 503 }); }
}
export async function PUT(request: Request) {
  if (!isSameOriginRequest(request) || !getAdminSession(request)) return Response.json({ error: "Нет доступа." }, { status: 403 });
  try {
    const parsed = additionalCoursesSchema.safeParse(await request.json());
    if (!parsed.success) return Response.json({ error: "Укажите название и проверьте ссылку HTTPS." }, { status: 400 });
    const prisma = getPrisma();
    const row = await prisma.siteContent.findUnique({ where: { section: "additional-courses" } });
    const previous = additionalCoursesSchema.safeParse(row?.value);
    const existing = assignCourseSlugs(previous.success ? previous.data : []);
    const courses = assignCourseSlugs(parsed.data.map((course) => ({ ...course, slug: existing.find((item) => item.id === course.id)?.slug })));
    await prisma.siteContent.upsert({ where: { section: "additional-courses" }, create: { section: "additional-courses", value: courses }, update: { value: courses } });
    return Response.json({ ok: true, courses });
  } catch { return Response.json({ error: "Не удалось сохранить курсы." }, { status: 503 }); }
}
