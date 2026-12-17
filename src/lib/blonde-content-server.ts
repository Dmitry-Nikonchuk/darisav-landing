import { blondeContentSchema, defaultBlondeContent } from "@/lib/blonde-content";
import { getPrisma } from "@/lib/prisma";

export async function getBlondeContent() {
  const row = await getPrisma().siteContent.findUnique({ where: { section: "blonde" } });
  if (!row) return defaultBlondeContent;
  return blondeContentSchema.parse(row.value);
}
