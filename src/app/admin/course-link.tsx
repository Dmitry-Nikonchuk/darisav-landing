"use client";

import { useState } from "react";

export default function CourseLink({ id }: { id: string }) {
  const [message, setMessage] = useState("");
  const path = `/?course=${encodeURIComponent(id)}`;
  async function copyLink() {
    try {
      await navigator.clipboard.writeText(new URL(path, window.location.origin).href);
      setMessage("Ссылка скопирована.");
    } catch {
      setMessage("Не удалось скопировать ссылку. Откройте её и скопируйте адрес из браузера.");
    }
  }
  return <p>Прямая ссылка на курс: <a href={path} target="_blank" rel="noreferrer">{path}</a>{" "}<button type="button" onClick={copyLink}>Скопировать ссылку</button> <span role="status">{message}</span></p>;
}
