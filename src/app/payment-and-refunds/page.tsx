import { getSiteDetails } from "@/lib/site-details-server";
import { defaultSiteDetails } from "@/lib/site-details";
import { getPaymentCopy } from "@/lib/payment-copy-server";
import { defaultPaymentCopy } from "@/lib/payment-copy";
import type { Metadata } from "next";
import BackButton from "./back-button";

export async function generateMetadata(): Promise<Metadata> {
  const copy = await getPaymentCopy().catch(() => defaultPaymentCopy);
  return { title: copy.title, description: copy.metaDescription };
}
export const dynamic = "force-dynamic";
export default async function PaymentAndRefundsPage() {
  const [details, copy] = await Promise.all([getSiteDetails().catch(() => defaultSiteDetails), getPaymentCopy().catch(() => defaultPaymentCopy)]);
  return <main className="checkout-page payment-terms-page"><BackButton label={copy.back} /><article className="checkout-panel payment-terms-panel">
    <p className="eyebrow eyebrow-burgundy">{copy.eyebrow}</p><h1>{copy.title}</h1>
    <section><h2>{copy.orderTitle}</h2><ol><li>{copy.step1}</li><li>{copy.step2}</li><li>{copy.step3}</li><li>{copy.step4}</li></ol><p>{copy.delivery}</p></section>
    <section><h2>{copy.cardTitle}</h2><p>{copy.webpayIntro}{" "}<a href="https://www.webpay.by" target="_blank" rel="noopener noreferrer">{copy.webpayLink}</a>.</p><p>{copy.security}</p><p>{copy.receipt}</p></section>
    <section><h2>{copy.refundTitle}</h2><p>{copy.refundBeforeAccess}</p><p>{copy.refundAfterAccess}</p><p>{copy.refundBeforeEmail}{" "}<a href={`mailto:${details.email}`}>{details.email}</a>. {copy.refundAfterEmail}</p><p>{copy.refundCard}</p></section>
    <section><h2>{copy.supportTitle}</h2><p>{copy.supportBeforePhone}{" "}<a href={`tel:${details.phone.replace(/[^+\d]/g, "")}`}>{details.phone}</a>{" "}{copy.supportBetween}{" "}<a href={`mailto:${details.email}`}>{details.email}</a>. {copy.supportAfter}</p></section>
    <p className="payment-terms-contract">{copy.contractBefore}{" "}<a href="/legal/public-contract" target="_blank" rel="noopener noreferrer">{copy.contractLink}</a>.</p>
  </article></main>;
}
