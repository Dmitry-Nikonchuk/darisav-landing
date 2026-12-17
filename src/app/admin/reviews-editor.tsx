"use client";

import { useEffect, useState } from "react";

type Review = { author: string; text: string };

export default function ReviewsEditor() {
  const [reviews, setReviews] = useState<Review[] | null>(null);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/content/reviews", { cache: "no-store", signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error();
        setReviews(await response.json() as Review[]);
      })
      .catch(() => { if (!controller.signal.aborted) setMessage("Не удалось загрузить отзывы. Обновите страницу."); });
    return () => controller.abort();
  }, []);

  function change(index: number, patch: Partial<Review>) {
    setReviews((items) => items?.map((item, i) => i === index ? { ...item, ...patch } : item) ?? null);
  }

  function move(index: number, direction: number) {
    setReviews((items) => {
      if (!items) return null;
      const target = index + direction;
      if (target < 0 || target >= items.length) return items;
      const next = [...items];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  async function save() {
    if (!reviews || saving) return;
    setSaving(true);
    setMessage("");
    try {
      const response = await fetch("/api/content/reviews", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(reviews) });
      const result = await response.json() as { error?: string };
      if (!response.ok) throw new Error(result.error);
      setMessage("Отзывы сохранены.");
    } catch (error) {
      setMessage(error instanceof Error && error.message ? error.message : "Не удалось сохранить отзывы.");
    } finally { setSaving(false); }
  }

  return <section>
    <h2>Отзывы</h2>
    {reviews?.map((review, index) => <fieldset key={index} style={{ margin: "1rem 0", padding: "1rem" }}>
      <legend>Отзыв {index + 1}</legend>
      <label>Автор <input value={review.author} onChange={(event) => change(index, { author: event.target.value })} /></label>
      <label style={{ display: "block" }}>Текст <textarea value={review.text} onChange={(event) => change(index, { text: event.target.value })} rows={4} style={{ display: "block", width: "100%" }} /></label>
      <button type="button" disabled={index === 0} onClick={() => move(index, -1)}>Вверх</button>{" "}
      <button type="button" disabled={index === reviews.length - 1} onClick={() => move(index, 1)}>Вниз</button>{" "}
      <button type="button" onClick={() => setReviews(reviews.filter((_, i) => i !== index))}>Удалить</button>
    </fieldset>)}
    {reviews && <><button type="button" onClick={() => setReviews([...reviews, { author: "", text: "" }])}>Добавить отзыв</button>{" "}<button type="button" disabled={saving} onClick={save}>Сохранить отзывы</button></>}
    <p role="status">{message}</p>
  </section>;
}
