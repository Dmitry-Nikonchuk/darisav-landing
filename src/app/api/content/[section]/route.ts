import { z } from "zod";
import { getAdminSession } from "@/lib/admin-auth";
import { defaultServices, defaultServiceComplexes } from "@/lib/default-services";
import { getPrisma } from "@/lib/prisma";
import { isSameOriginRequest } from "@/lib/security";

export const dynamic = "force-dynamic";
const schema = z.array(z.object({
  number: z.string().max(20),
  name: z.string().trim().min(1).max(200),
  detail: z.string().max(2000),
  price: z.string().max(100),
  bookingUrl: z.union([z.literal(""), z.url().refine((value) => new URL(value).protocol === "https:")]).optional(),
  featured: z.boolean().optional(),
})).max(100);
const defaults = { services: defaultServices, complexes: defaultServiceComplexes };
type Section = keyof typeof defaults;
type Context = { params: Promise<{ section: string }> };
function isSection(value: string): value is Section { return value === "services" || value === "complexes"; }

export async function GET(_request: Request, context: Context) {
  const { section } = await context.params;
  if (!isSection(section)) return new Response(null, { status: 404 });
  try {
    const stored = await getPrisma().siteContent.findUnique({ where: { section } });
    const parsed = schema.safeParse(stored?.value);
    return Response.json(parsed.success ? parsed.data : defaults[section], { headers: { "Cache-Control": "no-store" } });
  } catch { return Response.json({ error: "Не удалось загрузить данные." }, { status: 503 }); }
}

export async function PUT(request: Request, context: Context) {
  if (!isSameOriginRequest(request) || !getAdminSession(request)) return Response.json({ error: "Нет доступа." }, { status: 403 });
  const { section } = await context.params;
  if (!isSection(section)) return new Response(null, { status: 404 });
  try {
    const result = schema.safeParse(await request.json());
    if (!result.success) return Response.json({ error: "Проверьте названия и ссылки HTTPS." }, { status: 400 });
    await getPrisma().siteContent.upsert({ where: { section }, create: { section, value: result.data }, update: { value: result.data } });
    return Response.json({ ok: true });
  } catch { return Response.json({ error: "Не удалось сохранить данные." }, { status: 503 }); }
}
