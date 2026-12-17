"use client";
import { useEffect, useState } from "react";
import { newAdditionalCourse, type AdditionalCourse } from "@/lib/additional-courses";
import CourseLink from "./course-link";
import CourseGalleryEditor from "./course-gallery-editor";

const fields = [
  ["title", "Название"], ["subtitle", "Подзаголовок"], ["description", "Описание"],
  ["benefits", "Преимущества"], ["program", "Программа"], ["tariffs", "Тарифы"],
  ["faq", "Вопросы и ответы"], ["reviews", "Отзывы"], ["imageAlt", "Описание фотографии"], ["bookingUrl", "Ссылка для связи или записи"],
] as const;

export default function AdditionalCoursesEditor() {
  const [courses, setCourses] = useState<AdditionalCourse[] | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/content/additional-courses", { cache: "no-store", signal: controller.signal }).then(async (r) => { if (!r.ok) throw new Error(); setCourses(await r.json() as AdditionalCourse[]); }).catch(() => { if (!controller.signal.aborted) setMessage("Не удалось загрузить курсы."); });
    return () => controller.abort();
  }, []);
  function change(id: string, patch: Partial<AdditionalCourse>) { setCourses((items) => items?.map((item) => item.id === id ? { ...item, ...patch } : item) ?? null); }
  function move(index: number, step: number) { setCourses((items) => { if (!items || index + step < 0 || index + step >= items.length) return items; const next = [...items]; [next[index], next[index + step]] = [next[index + step], next[index]]; return next; }); }
  async function upload(id: string, file: File) {
    setBusy(true); setMessage("");
    try { const body = new FormData(); body.set("file", file); const response = await fetch("/api/admin/uploads", { method: "POST", body }); const result = await response.json() as { url?: string; type?: string; error?: string }; if (!response.ok || result.type !== "image" || !result.url) throw new Error(result.error ?? "Выберите изображение."); change(id, { image: result.url }); setMessage("Фото загружено. Сохраните курсы."); }
    catch (error) { setMessage(error instanceof Error ? error.message : "Не удалось загрузить фото."); } finally { setBusy(false); }
  }
  async function save() {
    if (!courses) return; setBusy(true); setMessage("");
    try { const response = await fetch("/api/content/additional-courses", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(courses) }); const body = await response.json() as { error?: string; courses?: AdditionalCourse[] }; if (!response.ok) throw new Error(body.error); if (body.courses) setCourses(body.courses); window.dispatchEvent(new Event("admin-courses-saved")); setMessage("Курсы сохранены."); }
    catch (error) { setMessage(error instanceof Error && error.message ? error.message : "Не удалось сохранить курсы."); } finally { setBusy(false); }
  }
  return <section><h2>Курсы без онлайн-оплаты</h2>
    <p>Добавьте курс, заполните нужные поля и укажите ссылку для связи или записи. Пустые блоки не отображаются. Включите публикацию и сохраните изменения, чтобы курс появился на сайте.</p>
    {courses?.map((course, index) => <details className="admin-list-item admin-course-item" key={course.id} open={openId === course.id}><summary onClick={(event) => { event.preventDefault(); setOpenId(openId === course.id ? null : course.id); }}><span>{course.title || "Новый курс"}</span><small>{course.published ? "Опубликован" : "Черновик"}</small></summary><div>
      {course.slug ? <><CourseLink id={course.slug} /><p>Ссылка работает после публикации курса и не меняется при переименовании.</p></> : <p>Ссылка будет создана после сохранения курса.</p>}
      {fields.map(([key, label]) => <label key={key} style={{ display: "block", margin: "0.75rem 0" }}>{label}<textarea rows={["title", "subtitle", "imageAlt", "bookingUrl"].includes(key) ? 1 : 4} style={{ display: "block", width: "100%" }} value={course[key]} onChange={(event) => change(course.id, { [key]: event.target.value })} /></label>)}
      <label><input type="checkbox" checked={course.published} onChange={(event) => change(course.id, { published: event.target.checked })} /> Опубликован</label>
      <p>{course.image && <><a href={course.image} target="_blank" rel="noreferrer">Открыть фотографию</a>{" "}<button type="button" onClick={() => change(course.id, { image: "" })}>Удалить фото</button></>}</p>
      <label>Загрузить фотографию <input type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={(event) => { const file = event.target.files?.[0]; if (file) void upload(course.id, file); event.target.value = ""; }} /></label>
      <CourseGalleryEditor photos={course.photos} onChange={(photos) => change(course.id, { photos })} disabled={busy} onBusyChange={setBusy} />
      <div><button type="button" disabled={index === 0} onClick={() => move(index, -1)}>Вверх</button>{" "}<button type="button" disabled={index === courses.length - 1} onClick={() => move(index, 1)}>Вниз</button>{" "}<button type="button" onClick={() => setCourses(courses.filter((item) => item.id !== course.id))}>Удалить курс</button></div>
    </div></details>)}
    {courses && <><button type="button" className="admin-add" onClick={() => { const course = newAdditionalCourse(); setCourses([...courses, course]); setOpenId(course.id); }}>Добавить курс</button><div className="admin-savebar"><span role="status">{message || "Изменения появятся на сайте после сохранения"}</span><button type="button" data-primary disabled={busy} onClick={save}>{busy ? "Сохранение…" : "Сохранить курсы"}</button></div></>}
    {!courses && <p role="status">{message}</p>}
  </section>;
}
