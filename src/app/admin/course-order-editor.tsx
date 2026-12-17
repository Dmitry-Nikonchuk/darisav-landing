"use client";
import { useEffect, useState } from "react";
import type { AdditionalCourse } from "@/lib/additional-courses";
import type { BlondeContent } from "@/lib/blonde-content";
import type { BrowContent } from "@/lib/brow-content";

export default function CourseOrderEditor() {
  const [ids, setIds] = useState<string[] | null>(null);
  const [names, setNames] = useState<Record<string, string>>({ blonde: "BLONDE FORMULA", base: "BROW STYLIST" });
  const [message, setMessage] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    const refresh = () => Promise.all([fetch("/api/content/course-order", { cache: "no-store", signal: controller.signal }), fetch("/api/content/additional-courses", { cache: "no-store", signal: controller.signal }), fetch("/api/content/blonde", { cache: "no-store", signal: controller.signal }), fetch("/api/content/brow", { cache: "no-store", signal: controller.signal })]).then(async ([orderResponse, coursesResponse, blondeResponse, browResponse]) => {
      if (!orderResponse.ok || !coursesResponse.ok || !blondeResponse.ok || !browResponse.ok) throw new Error();
      const order = await orderResponse.json() as string[]; const courses = await coursesResponse.json() as AdditionalCourse[];
      const blonde = await blondeResponse.json() as BlondeContent; const brow = await browResponse.json() as BrowContent;
      const all = ["blonde", "base", ...courses.map((course) => course.id)];
      setNames({ blonde: blonde.title, base: brow.title, ...Object.fromEntries(courses.map((course) => [course.id, course.title])) });
      setIds((current) => {
        const existing = current ?? order;
        return [...existing.filter((id) => all.includes(id)), ...all.filter((id) => !existing.includes(id))];
      });
    }).catch(() => { if (!controller.signal.aborted) setMessage("Не удалось загрузить порядок курсов."); });
    void refresh();
    window.addEventListener("admin-courses-saved", refresh);
    return () => { controller.abort(); window.removeEventListener("admin-courses-saved", refresh); };
  }, []);
  async function save() {
    if (!ids) return; setMessage("");
    try { const r = await fetch("/api/content/course-order", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(ids) }); if (!r.ok) throw new Error(); setMessage("Порядок сохранён."); }
    catch { setMessage("Не удалось сохранить порядок."); }
  }
  function move(index: number, step: number) { if (!ids || index + step < 0 || index + step >= ids.length) return; const next = [...ids]; [next[index], next[index + step]] = [next[index + step], next[index]]; setIds(next); }
  return <section><h2>Порядок курсов</h2><p>Сначала сохраните новые или удалённые курсы, затем измените общий порядок.</p>{ids && <><ol>{ids.map((id, index) => <li key={id}>{names[id] ?? id}{" "}<button type="button" disabled={index === 0} onClick={() => move(index, -1)}>Вверх</button>{" "}<button type="button" disabled={index === ids.length - 1} onClick={() => move(index, 1)}>Вниз</button></li>)}</ol><button type="button" onClick={save}>Сохранить порядок</button></>}<p role="status">{message}</p></section>;
}
