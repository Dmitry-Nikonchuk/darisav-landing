import BlondeFormulaCheckout from "./checkout-client";
import { getWebPayConfiguration } from "@/lib/webpay";
import { getBlondeContent } from "@/lib/blonde-content-server";
import { defaultBlondeContent } from "@/lib/blonde-content";
import { formatCourseAmount } from "@/lib/course-pricing";
import { getPaymentCopy } from "@/lib/payment-copy-server";
import { defaultPaymentCopy } from "@/lib/payment-copy";

export const dynamic = "force-dynamic";

export default async function BlondeFormulaCheckoutPage() {
  const copy = await getPaymentCopy().catch(() => defaultPaymentCopy);
  let priceLabel: string = copy.unavailable;
  let expectedAmount: string | null = null;
  let expectedCurrency: string | null = null;
  let content = defaultBlondeContent;
  try {
    const [course, configuration] = await Promise.all([getBlondeContent(), Promise.resolve(getWebPayConfiguration())]);
    content = course;
    expectedAmount = course.price;
    expectedCurrency = configuration.currency;
    priceLabel = formatCourseAmount(course.price, configuration.currency);
  } catch {
    // Payment stays disabled until the current price and configuration can be read.
  }
  return <BlondeFormulaCheckout priceLabel={priceLabel} expectedAmount={expectedAmount} expectedCurrency={expectedCurrency} title={content.title} subtitle={content.subtitle} eyebrow={content.eyebrow} copy={copy} />;
}
