import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { getAdminSession } from "@/lib/admin-auth";
import { isSameOriginRequest } from "@/lib/security";
import { uploadDirectory } from "@/lib/uploads";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!isSameOriginRequest(request) || !getAdminSession(request)) return Response.json({ error: "Нет доступа." }, { status: 403 });
  try {
    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File) || file.size === 0 || file.size > 10 * 1024 * 1024) return Response.json({ error: "Выберите файл размером до 10 МБ." }, { status: 400 });
    const data = Buffer.from(await file.arrayBuffer());
    const extension = data.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff])) ? "jpg"
      : data.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) ? "png"
      : data.subarray(0, 4).toString() === "RIFF" && data.subarray(8, 12).toString() === "WEBP" ? "webp"
      : data.subarray(0, 5).toString() === "%PDF-" ? "pdf" : null;
    if (!extension) return Response.json({ error: "Поддерживаются JPG, PNG, WebP и PDF." }, { status: 400 });
    const directory = uploadDirectory();
    await mkdir(directory, { recursive: true });
    const name = `${randomUUID()}.${extension}`;
    await writeFile(path.join(directory, name), data, { flag: "wx" });
    return Response.json({ url: `/uploads/${name}`, type: extension === "pdf" ? "pdf" : "image" });
  } catch { return Response.json({ error: "Не удалось загрузить файл. Проверьте настройки хранилища." }, { status: 503 }); }
}
