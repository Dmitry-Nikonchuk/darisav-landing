import { getPrisma } from "@/lib/prisma";
import { copyGroups, defaultSiteCopy, siteCopySchema, type SiteCopy } from "@/lib/site-copy";

export async function getSiteCopy(): Promise<SiteCopy> {
  const rows = await getPrisma().siteContent.findMany({ where: { section: { in: ["copy", ...Object.keys(copyGroups).map((group) => `copy:${group}`)] } } });
  const legacy = siteCopySchema.safeParse({ ...defaultSiteCopy, ...(rows.find((row) => row.section === "copy")?.value as object ?? {}) });
  const values: SiteCopy = { ...(legacy.success ? legacy.data : defaultSiteCopy) };
  for (const [group, keys] of Object.entries(copyGroups)) {
    const value = rows.find((row) => row.section === `copy:${group}`)?.value;
    if (!value || typeof value !== "object" || Array.isArray(value)) continue;
    const candidate = siteCopySchema.safeParse({ ...values, ...value });
    if (candidate.success) for (const key of keys) values[key] = candidate.data[key];
  }
  return values;
}
