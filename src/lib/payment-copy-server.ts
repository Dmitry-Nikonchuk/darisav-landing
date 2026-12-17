import { getPrisma } from "@/lib/prisma";
import { defaultPaymentCopy, paymentCopySchema } from "@/lib/payment-copy";
export async function getPaymentCopy() {
  const row = await getPrisma().siteContent.findUnique({ where: { section: "payment-copy" } });
  const parsed = paymentCopySchema.safeParse({ ...defaultPaymentCopy, ...(row?.value as object ?? {}) });
  return parsed.success ? parsed.data : defaultPaymentCopy;
}
