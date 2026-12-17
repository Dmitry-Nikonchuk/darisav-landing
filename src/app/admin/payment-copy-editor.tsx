"use client";
import { useEffect, useState } from "react";
import { paymentCopyLabels, type PaymentCopy } from "@/lib/payment-copy";
export default function PaymentCopyEditor() {
  const [values, setValues] = useState<PaymentCopy | null>(null); const [message, setMessage] = useState(""); const [busy, setBusy] = useState(false);
  useEffect(() => { const c = new AbortController(); fetch("/api/content/payment-copy", { cache: "no-store", signal: c.signal }).then(async (r) => { if (!r.ok) throw new Error(); setValues(await r.json() as PaymentCopy); }).catch(() => { if (!c.signal.aborted) setMessage("Не удалось загрузить тексты оплаты."); }); return () => c.abort(); }, []);
  async function save() { if (!values) return; setBusy(true); setMessage(""); try { const r = await fetch("/api/content/payment-copy", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(values) }); const body = await r.json() as { error?: string }; if (!r.ok) throw new Error(body.error); setMessage("Тексты оплаты сохранены."); } catch (e) { setMessage(e instanceof Error && e.message ? e.message : "Не удалось сохранить тексты оплаты."); } finally { setBusy(false); } }
  return <section><h2>Тексты оплаты и возврата</h2>{values && <>{(Object.keys(paymentCopyLabels) as (keyof PaymentCopy)[]).map((key) => <label key={key} style={{ display: "block", margin: "1rem 0" }}>{paymentCopyLabels[key]}<textarea rows={values[key].length > 100 ? 4 : 2} style={{ display: "block", width: "100%" }} value={values[key]} onChange={(e) => setValues({ ...values, [key]: e.target.value })} /></label>)}<button type="button" disabled={busy} onClick={save}>Сохранить тексты оплаты</button></>}<p role="status">{message}</p></section>;
}
