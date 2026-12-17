"use client";
import { useEffect, useState } from "react";
import type { BrowContent } from "@/lib/brow-content";
import CourseLink from "./course-link";
import CourseGalleryEditor from "./course-gallery-editor";

const labels: Record<string, string> = { title: "Название", eyebrow: "Формат курса", subtitle: "Подзаголовок", description: "Описание карточки", intro: "Описание курса", benefitsNote: "Дополнение к преимуществам", image: "Фото карточки", imageAlt: "Описание фото карточки", bookingUrl: "Ссылка для записи", metadata: "Особенности", benefits: "Преимущества", modules: "Программа", items: "Темы модуля", tariffs: "Тарифы", name: "Название", price: "Цена", demoModels: "Показательные модели", practice: "Практика", extras: "Дополнительно", faq: "Вопросы и ответы", question: "Вопрос", answer: "Ответ", reviews: "Отзывы", photos: "Фото работ", src: "Фото", alt: "Описание фото" };
type Path = (string | number)[];
const arrayDefaults: Record<string, unknown> = { metadata: "", benefits: "", reviews: "", items: "", extras: "", modules: { title: "", items: [] }, tariffs: { name: "", price: "", demoModels: "", practice: "", extras: [] }, faq: { question: "", answer: "" }, photos: { src: "", alt: "" } };

export default function BrowEditor() {
  const [values, setValues] = useState<BrowContent | null>(null); const [message, setMessage] = useState(""); const [busy, setBusy] = useState(false);
  useEffect(() => { const c = new AbortController(); fetch("/api/content/brow", { cache: "no-store", signal: c.signal }).then(async (r) => { if (!r.ok) throw new Error(); setValues(await r.json() as BrowContent); }).catch(() => { if (!c.signal.aborted) setMessage("Не удалось загрузить курс."); }); return () => c.abort(); }, []);
  function change(path: Path, replacement: unknown) {
    setValues((current) => {
      if (!current) return current;
      const next = structuredClone(current);
      let target = next as unknown as Record<string | number, unknown>;
      for (const part of path.slice(0, -1)) target = target[part] as Record<string | number, unknown>;
      target[path[path.length - 1]] = replacement;
      return next;
    });
  }
  async function upload(path: Path, file: File) { setBusy(true); try { const body = new FormData(); body.set("file", file); const r = await fetch("/api/admin/uploads", { method: "POST", body }); const result = await r.json() as { url?: string; type?: string; error?: string }; if (!r.ok || result.type !== "image" || !result.url) throw new Error(result.error ?? "Выберите изображение."); change(path, result.url); setMessage("Фото загружено. Сохраните курс."); } catch (e) { setMessage(e instanceof Error ? e.message : "Не удалось загрузить фото."); } finally { setBusy(false); } }
  function render(value: unknown, path: Path, name: string): React.ReactNode {
    if (typeof value === "string") {
      if (name === "image") return <div key={path.join(".")} className="admin-cover"><span className="admin-field-label">{labels[name]}</span>{value && <a href={value} target="_blank" rel="noreferrer">Открыть текущую обложку</a>}<label>Заменить фотографию<input type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={(e) => { const file = e.target.files?.[0]; if (file) void upload(path, file); e.target.value = ""; }} /></label>{value && <button type="button" onClick={() => change(path, "")}>Удалить обложку</button>}</div>;
      const parent = path[path.length - 2];
      const long = ["description", "intro", "benefitsNote", "answer"].includes(name) || ["benefits", "reviews", "items", "extras"].includes(String(parent));
      return <div key={path.join(".")} className="admin-field"><label>{labels[name] ?? name}{long ? <textarea rows={4} value={value} onChange={(e) => change(path, e.target.value)} /> : <input value={value} onChange={(e) => change(path, e.target.value)} />}</label></div>;
    }
    if (Array.isArray(value)) return <details key={path.join(".")} className="admin-subsection"><summary><span>{labels[name] ?? name}</span><small>{value.length}</small></summary><div className="admin-subsection-body">{value.map((item, index) => {
      const controls = <div className="admin-item-actions"><button type="button" disabled={index === 0} onClick={() => { const next = [...value]; [next[index - 1], next[index]] = [next[index], next[index - 1]]; change(path, next); }}>Вверх</button><button type="button" disabled={index === value.length - 1} onClick={() => { const next = [...value]; [next[index + 1], next[index]] = [next[index], next[index + 1]]; change(path, next); }}>Вниз</button><button type="button" onClick={() => change(path, value.filter((_, i) => i !== index))}>Удалить</button></div>;
      if (item && typeof item === "object" && !Array.isArray(item)) { const object = item as Record<string, unknown>; const title = typeof object.title === "string" && object.title || typeof object.name === "string" && object.name || typeof object.question === "string" && object.question || `Элемент ${index + 1}`; return <details className="admin-list-item" key={index}><summary>{title}</summary><div>{render(item, [...path, index], `${index + 1}`)}{controls}</div></details>; }
      return <div className="admin-list-row" key={index}>{render(item, [...path, index], `${index + 1}`)}{controls}</div>;
    })}<button type="button" className="admin-add" onClick={() => change(path, [...value, structuredClone(arrayDefaults[name])])}>Добавить</button></div></details>;
    if (value && typeof value === "object") return <div key={path.join(".")}>{Object.entries(value).map(([key, item]) => render(item, [...path, key], key))}</div>;
    return null;
  }
  async function save() { if (!values) return; setBusy(true); setMessage(""); try { const r = await fetch("/api/content/brow", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(values) }); const body = await r.json() as { error?: string }; if (!r.ok) throw new Error(body.error); window.dispatchEvent(new Event("admin-courses-saved")); setMessage("Курс сохранён."); } catch (e) { setMessage(e instanceof Error && e.message ? e.message : "Не удалось сохранить курс."); } finally { setBusy(false); } }
  return <section><h2>BROW STYLIST</h2>{values && <><CourseLink id="base" /><p>Курс без онлайн-оплаты: укажите ссылку для связи, заполните нужные поля и сохраните изменения.</p><label><input type="checkbox" checked={values.published} onChange={(e) => setValues({ ...values, published: e.target.checked })} /> Опубликован</label>{" "}<button type="button" onClick={() => setValues({ ...values, deleted: !values.deleted })}>{values.deleted ? "Восстановить курс" : "Удалить курс"}</button>{values.deleted && <p>Курс будет скрыт после сохранения.</p>}{Object.entries(values).filter(([key]) => key !== "published" && key !== "deleted" && key !== "photos").map(([key, value]) => render(value, [key], key))}<CourseGalleryEditor photos={values.photos} onChange={(photos) => setValues((current) => current && { ...current, photos })} disabled={busy} onBusyChange={setBusy} /><div className="admin-savebar"><span role="status">{message || "Изменения появятся на сайте после сохранения"}</span><button type="button" data-primary disabled={busy} onClick={save}>{busy ? "Сохранение…" : "Сохранить изменения"}</button></div></>}{!values && <p role="status">{message}</p>}</section>;
}
