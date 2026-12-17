import path from "node:path";

export function uploadDirectory() {
  const directory = process.env.SITE_UPLOAD_DIR?.trim();
  if (!directory || !path.isAbsolute(directory)) throw new Error("SITE_UPLOAD_DIR must be an absolute path");
  return directory;
}

export function uploadMime(name: string) {
  if (!/^[a-f0-9-]{36}\.(jpg|png|webp|pdf)$/.test(name)) return null;
  if (name.endsWith(".jpg")) return "image/jpeg";
  if (name.endsWith(".png")) return "image/png";
  if (name.endsWith(".webp")) return "image/webp";
  return "application/pdf";
}
