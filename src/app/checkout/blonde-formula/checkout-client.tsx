"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { FaArrowRight, FaTelegramPlane } from "react-icons/fa";
import type { PaymentCopy } from "@/lib/payment-copy";

type AuthState = "checking" | "authenticated" | "anonymous";

export default function BlondeFormulaCheckout({ priceLabel, expectedAmount, expectedCurrency, title, subtitle, eyebrow, copy }: { priceLabel: string; expectedAmount: string | null; expectedCurrency: string | null; title: string; subtitle: string; eyebrow: string; copy: PaymentCopy }) {
  const [authState, setAuthState] = useState<AuthState>("checking");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  const refreshSession = useCallback(async () => {
    try {
      const response = await fetch("/api/auth/session", { cache: "no-store" });
      const data = (await response.json()) as { authenticated?: boolean };
      setAuthState(data.authenticated ? "authenticated" : "anonymous");
    } catch {
      setAuthState("anonymous");
      setMessage(copy.loginCheckFailed);
    }
  }, [copy.loginCheckFailed]);

  useEffect(() => {
    const timer = window.setTimeout(() => void refreshSession(), 0);
    const onMessage = (event: MessageEvent) => {
      if (
        event.origin !== window.location.origin ||
        event.data?.type !== "blonde-formula-telegram-login"
      ) {
        return;
      }
      if (event.data.success) {
        setMessage(copy.loginSuccess);
        void refreshSession();
      } else {
        setMessage(copy.loginFailed);
      }
    };
    window.addEventListener("message", onMessage);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("message", onMessage);
    };
  }, [refreshSession, copy.loginSuccess, copy.loginFailed]);

  function startTelegramLogin() {
    setMessage("");

    // Mobile browsers handle OAuth popups inconsistently, so keep the
    // Telegram round trip in the current tab on phones and tablets.
    const isTouchDevice =
      window.matchMedia("(pointer: coarse)").matches ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    if (isTouchDevice) {
      window.location.assign(
        new URL("/api/auth/telegram/start?popup=0", window.location.origin).toString(),
      );
      return;
    }

    const popup = window.open(
      "/api/auth/telegram/start?popup=1",
      "blonde-formula-telegram-login",
      "popup=yes,width=520,height=680,resizable=yes,scrollbars=yes",
    );
    if (!popup) {
      window.location.assign(
        new URL("/api/auth/telegram/start?popup=0", window.location.origin).toString(),
      );
    }
  }

  async function beginPayment() {
    if (busy) return;
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/checkout/blonde-formula", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ expectedAmount, expectedCurrency }),
      });
      const data = (await response.json()) as {
        action?: string;
        fields?: Record<string, string>;
        error?: string;
      };
      if (!response.ok || !data.action || !data.fields) {
        if (response.status === 401) setAuthState("anonymous");
        throw new Error(data.error ?? copy.prepareFailed);
      }

      const paymentUrl = new URL(data.action);
      if (
        paymentUrl.protocol !== "https:" ||
        !["securesandbox.webpay.by", "payment.webpay.by"].includes(paymentUrl.hostname)
      ) {
        throw new Error(copy.invalidPaymentUrl);
      }

      const form = document.createElement("form");
      form.method = "POST";
      form.action = paymentUrl.toString();
      form.acceptCharset = "UTF-8";
      for (const [name, value] of Object.entries(data.fields)) {
        const input = document.createElement("input");
        input.type = "hidden";
        input.name = name;
        input.value = value;
        form.append(input);
      }
      document.body.append(form);
      form.submit();
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : copy.paymentFailed,
      );
      setBusy(false);
    }
  }

  return (
    <main className="checkout-page">
      <Link className="checkout-back-link" href="/#course">
        {copy.checkoutBack}
      </Link>
      <section className="checkout-panel" aria-labelledby="checkout-title">
        <p className="eyebrow eyebrow-burgundy">{eyebrow}</p>
        <h1 id="checkout-title">{title}</h1>
        <p className="checkout-description">{subtitle}</p>
        <p className="checkout-price">{priceLabel}</p>
        <p className="checkout-copy">
          {copy.checkoutIntro}
        </p>

        {authState === "checking" && (
          <p className="checkout-status" role="status">{copy.checkoutChecking}</p>
        )}
        {authState === "anonymous" && (
          <button className="button button-burgundy checkout-action" type="button" onClick={startTelegramLogin}>
            <FaTelegramPlane aria-hidden="true" /> {copy.checkoutLogin}
          </button>
        )}
        {authState === "authenticated" && (
          <button className="button button-burgundy checkout-action" type="button" onClick={beginPayment} disabled={busy || !expectedAmount || !expectedCurrency}>
            {busy ? copy.checkoutBusy : copy.checkoutPay}
            {!busy && <FaArrowRight aria-hidden="true" />}
          </button>
        )}
        {message && <p className="checkout-status" role="status">{message}</p>}
        <p className="checkout-terms-link">
          {copy.checkoutTermsBefore}{" "}
          <Link href="/payment-and-refunds">{copy.checkoutTermsLink}</Link>
          {" "}{copy.checkoutTermsAnd}{" "}
          <a href="/legal/public-contract" target="_blank" rel="noopener noreferrer">{copy.checkoutTermsContract}</a>.
        </p>
        <p className="checkout-footnote">
          {copy.checkoutFootnote}
        </p>
      </section>
    </main>
  );
}
