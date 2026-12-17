"use client";
import { useEffect, useState } from "react";

type Service = { number: string; name: string; detail: string; price: string; bookingUrl?: string; featured?: boolean };

export default function ServicesEditor({ section, title }: { section: "services" | "complexes"; title: string }) {
  const [items, setItems] = useState<Service[] | null>(null);
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/content/${section}`, { cache: "no-store", signal: controller.signal })
      .then(async (response) => { if (!response.ok) throw new Error(); setItems(await response.json() as Service[]); })
      .catch(() => { if (!controller.signal.aborted) setMessage("Не удалось загрузить данные. Обновите страницу."); });
    return () => controller.abort();
  }, [section]);
  function change(index: number, patch: Partial<Service>) { setItems((current) => current?.map((item, i) => i === index ? { ...item, ...patch } : item) ?? null); }
  function move(index: number, step: number) {
    setItems((current) => {
      if (!current || index + step < 0 || index + step >= current.length) return current;
      const next = [...current]; [next[index], next[index + step]] = [next[index + step], next[index]]; return next;
    });
  }
  async function save() {
    if (!items || saving) return;
    setSaving(true); setMessage("");
    try {
      const values = items.map((item, index) => ({ ...item, number: String(index + 1).padStart(2, "0") }));
      const response = await fetch(`/api/content/${section}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(values) });
      const body = await response.json() as { error?: string };
      if (!response.ok) throw new Error(body.error);
      setItems(values); setMessage("Сохранено.");
    } catch (error) { setMessage(error instanceof Error && error.message ? error.message : "Не удалось сохранить."); }
    finally { setSaving(false); }
  }
  return <section><h2>{title}</h2>
    {items?.map((item, index) => <details className="admin-list-item" key={index} open={openIndex === index}><summary onClick={(event) => { event.preventDefault(); setOpenIndex(openIndex === index ? null : index); }}><span>{item.name || `Новая запись ${index + 1}`}</span><small>{item.price}</small></summary><div>
      <label>Название <input value={item.name} onChange={(e) => change(index, { name: e.target.value })} /></label>
      <label style={{ display: "block" }}>Описание <textarea value={item.detail} onChange={(e) => change(index, { detail: e.target.value })} rows={3} style={{ display: "block", width: "100%" }} /></label>
      <label>Цена <input value={item.price} onChange={(e) => change(index, { price: e.target.value })} /></label>
      <label style={{ display: "block" }}>Ссылка для записи <input type="url" value={item.bookingUrl ?? ""} onChange={(e) => change(index, { bookingUrl: e.target.value })} /></label>
      {section === "complexes" && <label><input type="checkbox" checked={!!item.featured} onChange={(e) => change(index, { featured: e.target.checked })} /> Премиальный комплекс</label>}
      <div><button type="button" disabled={index === 0} onClick={() => move(index, -1)}>Вверх</button>{" "}<button type="button" disabled={index === items.length - 1} onClick={() => move(index, 1)}>Вниз</button>{" "}<button type="button" onClick={() => setItems(items.filter((_, i) => i !== index))}>Удалить</button></div>
    </div></details>)}
    {items && <><button type="button" onClick={() => { setOpenIndex(items.length); setItems([...items, { number: "", name: "", detail: "", price: "", bookingUrl: "" }]); }}>Добавить</button>{" "}<button type="button" data-primary disabled={saving} onClick={save}>Сохранить</button></>}
    <p role="status">{message}</p>
  </section>;
}
