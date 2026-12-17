"use client";
import { useEffect, useState } from "react";
type Item = { image: string; alt: string; caption: string };

export default function PortfolioEditor() {
  const [items, setItems] = useState<Item[] | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/content/portfolio", { cache: "no-store", signal: controller.signal }).then(async (response) => {
      if (!response.ok) throw new Error(); setItems(await response.json() as Item[]);
    }).catch(() => { if (!controller.signal.aborted) setMessage("Не удалось загрузить портфолио."); });
    return () => controller.abort();
  }, []);
  function change(index: number, patch: Partial<Item>) { setItems((current) => current?.map((item, i) => i === index ? { ...item, ...patch } : item) ?? null); }
  function move(index: number, step: number) { setItems((current) => { if (!current || index + step < 0 || index + step >= current.length) return current; const next = [...current]; [next[index], next[index + step]] = [next[index + step], next[index]]; return next; }); }
  async function upload(file: File) {
    setBusy(true); setMessage("");
    try {
      const body = new FormData(); body.set("file", file);
      const response = await fetch("/api/admin/uploads", { method: "POST", body });
      const result = await response.json() as { url?: string; type?: string; error?: string };
      if (!response.ok || result.type !== "image" || !result.url) throw new Error(result.error ?? "Выберите изображение.");
      setItems((current) => [...(current ?? []), { image: result.url!, alt: "", caption: "" }]);
      setMessage("Фото загружено. Сохраните раздел, чтобы опубликовать изменения.");
    } catch (error) { setMessage(error instanceof Error ? error.message : "Не удалось загрузить фото."); }
    finally { setBusy(false); }
  }
  async function save() {
    if (!items) return; setBusy(true); setMessage("");
    try {
      const response = await fetch("/api/content/portfolio", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(items) });
      const result = await response.json() as { error?: string }; if (!response.ok) throw new Error(result.error);
      setMessage("Портфолио сохранено.");
    } catch (error) { setMessage(error instanceof Error && error.message ? error.message : "Не удалось сохранить портфолио."); }
    finally { setBusy(false); }
  }
  return <section><h2>Портфолио</h2>
    {items?.map((item, index) => <fieldset key={`${item.image}-${index}`} style={{ margin: "1rem 0", padding: "1rem" }}><legend>Фото {index + 1}</legend>
      {/* Uploaded paths are local, and the original size is not known here. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={item.image} alt={item.alt} style={{ maxWidth: "12rem", maxHeight: "10rem", objectFit: "contain" }} />
      <label style={{ display: "block" }}>Описание изображения <input value={item.alt} onChange={(e) => change(index, { alt: e.target.value })} /></label>
      <label style={{ display: "block" }}>Подпись <input value={item.caption} onChange={(e) => change(index, { caption: e.target.value })} /></label>
      <button type="button" disabled={index === 0} onClick={() => move(index, -1)}>Вверх</button>{" "}<button type="button" disabled={index === items.length - 1} onClick={() => move(index, 1)}>Вниз</button>{" "}<button type="button" onClick={() => setItems(items.filter((_, i) => i !== index))}>Удалить</button>
    </fieldset>)}
    {items && <><label>Добавить фото <input type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={(e) => { const file = e.target.files?.[0]; if (file) void upload(file); e.target.value = ""; }} /></label>{" "}<button type="button" disabled={busy} onClick={save}>Сохранить портфолио</button></>}
    <p role="status">{message}</p>
  </section>;
}
