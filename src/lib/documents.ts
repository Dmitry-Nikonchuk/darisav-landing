import { z } from "zod";

const version = z.object({ url: z.string().regex(/^\/(?:documents\/[a-z0-9-]+\.pdf|uploads\/[a-f0-9-]{36}\.pdf)$/), date: z.string().max(40) });
export const documentSchema = z.array(z.object({ id: z.string().regex(/^[a-z0-9-]{1,80}$/), title: z.string().trim().min(1).max(200), current: version, archive: z.array(version).max(100) })).max(100).refine((docs) => new Set(docs.map((doc) => doc.id)).size === docs.length);
export type SiteDocument = z.infer<typeof documentSchema>[number];
export const defaultDocuments: SiteDocument[] = [
  { id: "public-contract", title: "Публичный договор", current: { url: "/documents/public-contract.pdf", date: "" }, archive: [] },
  { id: "privacy-policy", title: "Политика обработки персональных данных", current: { url: "/documents/privacy-policy.pdf", date: "" }, archive: [] },
  { id: "personal-data-agreement", title: "Согласие на обработку персональных данных", current: { url: "/documents/personal-data-agreement.pdf", date: "" }, archive: [] },
];
