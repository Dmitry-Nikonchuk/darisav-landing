import { z } from "zod";
import { getAdminSession } from "@/lib/admin-auth";
import { defaultPortfolio } from "@/lib/default-portfolio";
import { getPrisma } from "@/lib/prisma";
import { isSameOriginRequest } from "@/lib/security";

export const dynamic = "force-dynamic";
const schema = z.array(z.object({
  image: z.string().regex(/^\/(?:images\/[a-zA-Z0-9_./-]+|uploads\/[a-f0-9-]{36}\.(?:jpg|png|webp))$/),
  alt: z.string().max(300),
  caption: z.string().max(300),
})).max(100);

export async function GET() {
  try {
    const stored = await getPrisma().siteContent.findUnique({ where: { section: "portfolio" } });
    const parsed = schema.safeParse(stored?.value);
    return Response.json(parsed.success ? parsed.data : defaultPortfolio, { headers: { "Cache-Control": "no-store" } });
  } catch { return Response.json({ error: "Не удалось загрузить портфолио." }, { status: 503 }); }
}
export async function PUT(request: Request) {
  if (!isSameOriginRequest(request) || !getAdminSession(request)) return Response.json({ error: "Нет доступа." }, { status: 403 });
  try {
    const parsed = schema.safeParse(await request.json());
    if (!parsed.success) return Response.json({ error: "Проверьте фотографии и описания." }, { status: 400 });
    await getPrisma().siteContent.upsert({ where: { section: "portfolio" }, create: { section: "portfolio", value: parsed.data }, update: { value: parsed.data } });
    return Response.json({ ok: true });
  } catch { return Response.json({ error: "Не удалось сохранить портфолио." }, { status: 503 }); }
}
