"use client";
import { useState } from "react";
import type { CoursePhoto } from "@/lib/course-photo";

export default function CourseGalleryEditor({ photos, onChange, disabled, onBusyChange }: {
  photos: CoursePhoto[];
  onChange: (photos: CoursePhoto[]) => void;
  disabled: boolean;
  onBusyChange: (busy: boolean) => void;
}) {
  const [message, setMessage] = useState("");
  async function upload(file: File) {
    onBusyChange(true); setMessage("");
    try {
      const body = new FormData(); body.set("file", file);
      const response = await fetch("/api/admin/uploads", { method: "POST", body });
      const result = await response.json() as { url?: string; type?: string; error?: string };
      if (!response.ok || result.type !== "image" || !result.url) throw new Error(result.error ?? "Выберите изображение.");
      onChange([...photos, { src: result.url, alt: "" }]);
      setMessage("Фото загружено. Сохраните курс, чтобы опубликовать изменения.");
    } catch (error) { setMessage(error instanceof Error ? error.message : "Не удалось загрузить фото."); }
    finally { onBusyChange(false); }
  }
  function move(index: number, step: number) {
    const target = index + step;
    if (target < 0 || target >= photos.length) return;
    const next = [...photos]; [next[index], next[target]] = [next[target], next[index]]; onChange(next);
  }
  return <details className="admin-subsection"><summary><span>Галерея работ учениц</span><small>{photos.length}</small></summary><div className="admin-subsection-body">
    {photos.map((photo, index) => <div className="admin-gallery-item" key={`${photo.src}-${index}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={photo.src} alt={photo.alt} />
      <div>
      <a href={photo.src} target="_blank" rel="noreferrer">Открыть фото {index + 1}</a>
      <label style={{ display: "block" }}>Описание изображения <input disabled={disabled} value={photo.alt} onChange={(event) => onChange(photos.map((item, i) => i === index ? { ...item, alt: event.target.value } : item))} /></label>
      <button type="button" disabled={disabled || index === 0} onClick={() => move(index, -1)}>Вверх</button>{" "}
      <button type="button" disabled={disabled || index === photos.length - 1} onClick={() => move(index, 1)}>Вниз</button>{" "}
      <button type="button" disabled={disabled} onClick={() => onChange(photos.filter((_, i) => i !== index))}>Удалить</button>
      </div>
    </div>)}
    <label>Добавить фото в галерею <input type="file" accept="image/jpeg,image/png,image/webp" disabled={disabled || photos.length >= 100} onChange={(event) => { const file = event.target.files?.[0]; if (file) void upload(file); event.target.value = ""; }} /></label>
    <p role="status">{message}</p>
  </div></details>;
}
