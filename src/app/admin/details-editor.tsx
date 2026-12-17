"use client";
import { useEffect, useState } from "react";
import { siteDetailsLabels, type SiteDetails } from "@/lib/site-details";
export default function DetailsEditor() {
  const [values, setValues] = useState<SiteDetails | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/content/details", { cache: "no-store", signal: controller.signal }).then(async (r) => { if (!r.ok) throw new Error(); setValues(await r.json() as SiteDetails); }).catch(() => { if (!controller.signal.aborted) setMessage("Не удалось загрузить данные."); });
    return () => controller.abort();
  }, []);
  async function save() {
    if (!values) return; setBusy(true); setMessage("");
    try { const r = await fetch("/api/content/details", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(values) }); const body = await r.json() as { error?: string }; if (!r.ok) throw new Error(body.error); setMessage("Данные сохранены."); }
    catch (error) { setMessage(error instanceof Error && error.message ? error.message : "Не удалось сохранить данные."); }
    finally { setBusy(false); }
  }
  return <section><h2>Контакты и юридические данные</h2>{values && <>
    {(Object.keys(siteDetailsLabels) as (keyof SiteDetails)[]).map((key) => <label key={key} style={{ display: "block", margin: "1rem 0" }}>{siteDetailsLabels[key]}<input style={{ display: "block", width: "100%" }} value={values[key]} onChange={(e) => setValues({ ...values, [key]: e.target.value })} /></label>)}
    <button type="button" disabled={busy} onClick={save}>Сохранить данные</button></>}<p role="status">{message}</p></section>;
}
