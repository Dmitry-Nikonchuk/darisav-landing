import { getPrisma } from "@/lib/prisma";
import { defaultSiteDetails, siteDetailsSchema } from "@/lib/site-details";
export async function getSiteDetails() {
  const record = await getPrisma().siteContent.findUnique({ where: { section: "details" } });
  const result = siteDetailsSchema.safeParse(record?.value);
  return result.success ? result.data : defaultSiteDetails;
}
