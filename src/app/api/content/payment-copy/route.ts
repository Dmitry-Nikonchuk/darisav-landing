import { getAdminSession } from "@/lib/admin-auth";
import { getPaymentCopy } from "@/lib/payment-copy-server";
import { paymentCopySchema } from "@/lib/payment-copy";
import { getPrisma } from "@/lib/prisma";
import { isSameOriginRequest } from "@/lib/security";
export const dynamic = "force-dynamic";
export async function GET() { try { return Response.json(await getPaymentCopy(), { headers: { "Cache-Control": "no-store" } }); } catch { return Response.json({ error: "Не удалось загрузить тексты оплаты." }, { status: 503 }); } }
export async function PUT(request: Request) {
  if (!isSameOriginRequest(request) || !getAdminSession(request)) return Response.json({ error: "Нет доступа." }, { status: 403 });
  try { const parsed = paymentCopySchema.safeParse(await request.json()); if (!parsed.success) return Response.json({ error: "Проверьте тексты оплаты." }, { status: 400 }); await getPrisma().siteContent.upsert({ where: { section: "payment-copy" }, create: { section: "payment-copy", value: parsed.data }, update: { value: parsed.data } }); return Response.json({ ok: true }); }
  catch { return Response.json({ error: "Не удалось сохранить тексты оплаты." }, { status: 503 }); }
}
