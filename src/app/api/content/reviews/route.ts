import { z } from "zod";
import { getAdminSession } from "@/lib/admin-auth";
import { defaultReviews } from "@/lib/default-reviews";
import { getPrisma } from "@/lib/prisma";
import { isSameOriginRequest } from "@/lib/security";

export const dynamic = "force-dynamic";
const schema = z.array(z.object({
  author: z.string().trim().min(1).max(200),
  text: z.string().trim().min(1).max(5000),
})).max(100);

export async function GET() {
  try {
    const stored = await getPrisma().siteContent.findUnique({ where: { section: "reviews" } });
    const parsed = schema.safeParse(stored?.value);
    return Response.json(parsed.success ? parsed.data : defaultReviews, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ error: "Не удалось загрузить отзывы." }, { status: 503 });
  }
}

export async function PUT(request: Request) {
  if (!isSameOriginRequest(request)) return Response.json({ error: "Недействительный запрос." }, { status: 403 });
  if (!getAdminSession(request)) return Response.json({ error: "Нет доступа." }, { status: 403 });
  try {
    const result = schema.safeParse(await request.json());
    if (!result.success) return Response.json({ error: "Заполните автора и текст каждого отзыва." }, { status: 400 });
    await getPrisma().siteContent.upsert({
      where: { section: "reviews" },
      create: { section: "reviews", value: result.data },
      update: { value: result.data },
    });
    return Response.json({ ok: true });
  } catch {
    return Response.json({ error: "Не удалось сохранить отзывы." }, { status: 503 });
  }
}
