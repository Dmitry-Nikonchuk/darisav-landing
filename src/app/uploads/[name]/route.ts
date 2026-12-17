import { readFile } from "node:fs/promises";
import path from "node:path";
import { uploadDirectory, uploadMime } from "@/lib/uploads";

export const runtime = "nodejs";

export async function GET(_request: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const mime = uploadMime(name);
  if (!mime) return new Response(null, { status: 404 });
  try {
    const contents = await readFile(path.join(uploadDirectory(), name));
    return new Response(contents, { headers: { "Content-Type": mime, "X-Content-Type-Options": "nosniff", "Content-Security-Policy": "default-src 'none'; sandbox", "Cache-Control": "public, max-age=31536000, immutable" } });
  } catch { return new Response(null, { status: 404 }); }
}
