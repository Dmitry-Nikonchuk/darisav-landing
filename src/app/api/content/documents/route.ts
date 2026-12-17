import { getAdminSession } from "@/lib/admin-auth";
import { defaultDocuments, documentSchema } from "@/lib/documents";
import { getPrisma } from "@/lib/prisma";
import { isSameOriginRequest } from "@/lib/security";

export const dynamic = "force-dynamic";
export async function GET() {
  try {
    const stored = await getPrisma().siteContent.findUnique({ where: { section: "documents" } });
    const result = documentSchema.safeParse(stored?.value);
    return Response.json(result.success ? result.data : defaultDocuments, { headers: { "Cache-Control": "no-store" } });
  } catch { return Response.json({ error: "Не удалось загрузить документы." }, { status: 503 }); }
}
export async function PUT(request: Request) {
  if (!isSameOriginRequest(request) || !getAdminSession(request)) return Response.json({ error: "Нет доступа." }, { status: 403 });
  try {
    const result = documentSchema.safeParse(await request.json());
    if (!result.success || defaultDocuments.some((doc) => !result.data.some((item) => item.id === doc.id))) return Response.json({ error: "Проверьте документы. Основные документы должны оставаться доступными." }, { status: 400 });
    await getPrisma().siteContent.upsert({ where: { section: "documents" }, create: { section: "documents", value: result.data }, update: { value: result.data } });
    return Response.json({ ok: true });
  } catch { return Response.json({ error: "Не удалось сохранить документы." }, { status: 503 }); }
}
