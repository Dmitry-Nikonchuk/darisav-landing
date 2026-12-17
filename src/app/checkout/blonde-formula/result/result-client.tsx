"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { FaArrowRight } from "react-icons/fa";
import type { PaymentCopy } from "@/lib/payment-copy";

type PaymentStatus =
  | "pending_payment"
  | "paid"
  | "access_pending"
  | "access_granted"
  | "payment_failed"
  | "expired"
  | "refunded"
  | "chargeback";

type OrderResponse = {
  status: PaymentStatus;
  accessReady: boolean;
  inviteUrl: string | null;
};

export default function BlondeFormulaResult({
  siteOrderId,
  transactionId,
  cancelled,
  copy,
}: {
  siteOrderId: string;
  transactionId?: string;
  cancelled: boolean;
  copy: PaymentCopy;
}) {
  const [order, setOrder] = useState<OrderResponse | null>(null);
  const [message, setMessage] = useState("");

  const refresh = useCallback(async () => {
    try {
      const query = transactionId
        ? `?wsb_tid=${encodeURIComponent(transactionId)}`
        : "";
      const response = await fetch(
        `/api/checkout/orders/${encodeURIComponent(siteOrderId)}${query}`,
        { cache: "no-store" },
      );
      const data = (await response.json()) as OrderResponse & { error?: string };
      if (!response.ok) {
        setMessage(data.error ?? copy.resultError);
        return;
      }
      setOrder(data);
      setMessage("");
      if (data.inviteUrl) window.location.assign(data.inviteUrl);
    } catch {
      setMessage(copy.resultConnectionError);
    }
  }, [siteOrderId, transactionId, copy.resultError, copy.resultConnectionError]);

  useEffect(() => {
    const firstCheck = window.setTimeout(() => void refresh(), 0);
    const timer = window.setInterval(() => void refresh(), 5_000);
    return () => {
      window.clearTimeout(firstCheck);
      window.clearInterval(timer);
    };
  }, [refresh]);

  const status = order?.status;
  const waiting = status === "pending_payment" || !status;
  const accessPreparing = status === "paid" || status === "access_pending";
  const terminal =
    status === "payment_failed" ||
    status === "expired" ||
    (cancelled && waiting);

  return (
    <main className="checkout-page">
      <section className="checkout-panel checkout-result" aria-labelledby="result-title" aria-live="polite">
        <p className="eyebrow eyebrow-burgundy">BLONDE FORMULA</p>
        <h1 id="result-title">
          {order?.accessReady || status === "access_granted"
            ? copy.resultConfirmed
            : accessPreparing
              ? copy.resultPreparing
              : waiting
                ? copy.resultWaiting
                : terminal
                  ? copy.resultFailed
                  : status === "refunded" || status === "chargeback"
                    ? copy.resultRevoked
                    : copy.resultChecking}
        </h1>

        {(waiting || !order) && (
          <p className="checkout-copy">
            {copy.resultWaitingText}
          </p>
        )}
        {accessPreparing && (
          <p className="checkout-copy">
            {copy.resultPreparingText}
          </p>
        )}
        {(order?.accessReady || status === "access_granted") && !order?.inviteUrl && (
          <p className="checkout-copy">{copy.resultGrantedText}</p>
        )}
        {terminal && (
          <>
            <p className="checkout-copy">
              {copy.resultFailedText}
            </p>
            <button className="button button-burgundy checkout-action" type="button" onClick={() => void refresh()}>
              {copy.resultRetry} <FaArrowRight aria-hidden="true" />
            </button>
            <Link className="checkout-retry-link" href="/checkout/blonde-formula">{copy.resultRestart}</Link>
          </>
        )}
        {(status === "refunded" || status === "chargeback") && (
          <p className="checkout-copy">{copy.resultRevokedText}</p>
        )}
        {message && <p className="checkout-status" role="status">{message}</p>}
        {waiting && (
          <button className="checkout-refresh" type="button" onClick={() => void refresh()}>
            {copy.resultRefresh}
          </button>
        )}
        <p className="checkout-footnote">{copy.resultOrderNumber} {siteOrderId}</p>
      </section>
    </main>
  );
}
