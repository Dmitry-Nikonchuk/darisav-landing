import { defaultDocuments, documentSchema } from "@/lib/documents";
import { getPrisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let docs = defaultDocuments;
  try {
    const stored = await getPrisma().siteContent.findUnique({ where: { section: "documents" } });
    const parsed = documentSchema.safeParse(stored?.value);
    if (parsed.success) docs = parsed.data;
  } catch { return new Response("Документ временно недоступен.", { status: 503 }); }
  const doc = docs.find((item) => item.id === id);
  if (!doc) return new Response(null, { status: 404 });
  return new Response(null, { status: 302, headers: { Location: new URL(doc.current.url, request.url).toString(), "Cache-Control": "no-store" } });
}
