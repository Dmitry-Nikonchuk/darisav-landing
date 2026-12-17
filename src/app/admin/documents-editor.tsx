"use client";
import { useEffect, useState } from "react";
import type { SiteDocument } from "@/lib/documents";

export default function DocumentsEditor() {
  const [docs, setDocs] = useState<SiteDocument[] | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/content/documents", { cache: "no-store", signal: controller.signal }).then(async (response) => { if (!response.ok) throw new Error(); setDocs(await response.json() as SiteDocument[]); }).catch(() => { if (!controller.signal.aborted) setMessage("Не удалось загрузить документы."); });
    return () => controller.abort();
  }, []);
  async function upload(file: File, id?: string) {
    setBusy(true); setMessage("");
    try {
      const body = new FormData(); body.set("file", file);
      const response = await fetch("/api/admin/uploads", { method: "POST", body });
      const result = await response.json() as { url?: string; type?: string; error?: string };
      if (!response.ok || result.type !== "pdf" || !result.url) throw new Error(result.error ?? "Выберите PDF-файл.");
      const version = { url: result.url, date: new Date().toISOString() };
      setDocs((current) => id ? current?.map((doc) => doc.id === id ? { ...doc, current: version, archive: [doc.current, ...doc.archive] } : doc) ?? null : [...(current ?? []), { id: crypto.randomUUID(), title: file.name.replace(/\.pdf$/i, ""), current: version, archive: [] }]);
      setMessage("Файл загружен. Сохраните документы, чтобы опубликовать изменения.");
    } catch (error) { setMessage(error instanceof Error ? error.message : "Не удалось загрузить файл."); }
    finally { setBusy(false); }
  }
  async function save() {
    if (!docs) return; setBusy(true); setMessage("");
    try {
      const response = await fetch("/api/content/documents", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(docs) });
      const result = await response.json() as { error?: string }; if (!response.ok) throw new Error(result.error);
      setMessage("Документы сохранены.");
    } catch (error) { setMessage(error instanceof Error && error.message ? error.message : "Не удалось сохранить документы."); }
    finally { setBusy(false); }
  }
  return <section><h2>Юридические документы</h2>
    {docs?.map((doc, index) => <fieldset key={doc.id} style={{ margin: "1rem 0", padding: "1rem" }}><legend>Документ {index + 1}</legend>
      <label>Название <input value={doc.title} onChange={(e) => setDocs(docs.map((item) => item.id === doc.id ? { ...item, title: e.target.value } : item))} /></label>
      <p><a href={doc.current.url} target="_blank" rel="noreferrer">Открыть текущий PDF</a></p>
      <label>Заменить PDF <input type="file" accept="application/pdf" disabled={busy} onChange={(e) => { const file = e.target.files?.[0]; if (file) void upload(file, doc.id); e.target.value = ""; }} /></label>
      {doc.archive.length > 0 && <><p>Предыдущие версии</p><ul>{doc.archive.map((version, i) => <li key={`${version.url}-${i}`}><a href={version.url} target="_blank" rel="noreferrer">{version.date ? new Date(version.date).toLocaleString("ru-BY") : "Исходный документ"}</a>{" "}<button type="button" onClick={() => setDocs(docs.map((item) => item.id === doc.id ? { ...item, current: version, archive: [item.current, ...item.archive.filter((_, n) => n !== i)] } : item))}>Восстановить</button></li>)}</ul></>}
      {!['public-contract', 'privacy-policy', 'personal-data-agreement'].includes(doc.id) && <button type="button" onClick={() => setDocs(docs.filter((item) => item.id !== doc.id))}>Удалить</button>}
    </fieldset>)}
    {docs && <><label>Добавить документ <input type="file" accept="application/pdf" disabled={busy} onChange={(e) => { const file = e.target.files?.[0]; if (file) void upload(file); e.target.value = ""; }} /></label>{" "}<button type="button" disabled={busy} onClick={save}>Сохранить документы</button></>}
    <p role="status">{message}</p>
  </section>;
}
