"use client";

import { useState } from "react";
import Link from "next/link";
import CopyEditor from "./copy-editor";
import BlondeEditor from "./blonde-editor";
import BrowEditor from "./brow-editor";
import AdditionalCoursesEditor from "./additional-courses-editor";
import CourseOrderEditor from "./course-order-editor";
import ServicesEditor from "./services-editor";
import PortfolioEditor from "./portfolio-editor";
import ReviewsEditor from "./reviews-editor";
import DocumentsEditor from "./documents-editor";
import DetailsEditor from "./details-editor";
import PaymentCopyEditor from "./payment-copy-editor";

const groups = [
  { title: "Обучение", items: [["brow", "Brow Stylist"], ["blonde", "Blonde Formula"], ["courses", "Другие курсы"], ["order", "Порядок курсов"]] },
  { title: "Содержимое сайта", items: [["copy", "Тексты и фото"], ["services", "Услуги"], ["complexes", "Комплексы"], ["portfolio", "Портфолио"], ["reviews", "Отзывы"]] },
  { title: "Информация", items: [["documents", "Документы"], ["details", "Контакты и реквизиты"], ["payment", "Оплата и возврат"]] },
] as const;
type SectionId = (typeof groups)[number]["items"][number][0];
const sections: Record<SectionId, { title: string; description: string; content: React.ReactNode }> = {
  brow: { title: "Brow Stylist", description: "Информация о курсе, программа и работы учениц", content: <BrowEditor /> },
  blonde: { title: "Blonde Formula", description: "Информация об онлайн-курсе и работы учениц", content: <BlondeEditor /> },
  courses: { title: "Другие курсы", description: "Добавление и редактирование курсов без онлайн-оплаты", content: <AdditionalCoursesEditor /> },
  order: { title: "Порядок курсов", description: "Расположение курсов на главной странице", content: <CourseOrderEditor /> },
  copy: { title: "Тексты и фотографии", description: "Содержимое разделов и подписи сайта", content: <CopyEditor /> },
  services: { title: "Услуги", description: "Названия, описания, цены и ссылки для записи", content: <ServicesEditor section="services" title="Услуги" /> },
  complexes: { title: "Комплексы", description: "Состав, цены и ссылки для записи", content: <ServicesEditor section="complexes" title="Комплексы" /> },
  portfolio: { title: "Портфолио", description: "Фотографии работ и их порядок", content: <PortfolioEditor /> },
  reviews: { title: "Отзывы", description: "Отзывы клиентов на главной странице", content: <ReviewsEditor /> },
  documents: { title: "Документы", description: "Юридические документы и предыдущие версии", content: <DocumentsEditor /> },
  details: { title: "Контакты и реквизиты", description: "Контактная информация и юридические данные", content: <DetailsEditor /> },
  payment: { title: "Оплата и возврат", description: "Тексты об оплате, доступе и возврате", content: <PaymentCopyEditor /> },
};

export default function AdminShell() {
  const [active, setActive] = useState<SectionId>("brow");
  const selected = sections[active];
  return <div className="admin-workspace">
    <aside className="admin-sidebar" aria-label="Разделы панели">
      <Link className="admin-brand" href="/" aria-label="На главную сайта"><span>DS</span><span>Daria Savich<small>Управление сайтом</small></span></Link>
      <nav className="admin-navigation" aria-label="Разделы панели">
        {groups.map((group) => <div className="admin-nav-group" key={group.title}><h2>{group.title}</h2>{group.items.map(([id, label]) => <button key={id} type="button" className={active === id ? "is-active" : ""} aria-current={active === id ? "page" : undefined} onClick={() => setActive(id)}>{label}</button>)}</div>)}
      </nav>
      <a className="admin-site-link" href="/" target="_blank" rel="noopener noreferrer">Открыть сайт</a>
    </aside>
    <main className="admin-panel">
      <div className="admin-mobile-header"><Link className="admin-mobile-brand" href="/">Daria Savich <span>Управление сайтом</span></Link><a href="/" target="_blank" rel="noopener noreferrer">Открыть сайт</a></div>
      <label className="admin-mobile-selector">Раздел<select value={active} onChange={(event) => setActive(event.target.value as SectionId)}>{groups.map((group) => <optgroup key={group.title} label={group.title}>{group.items.map(([id, label]) => <option key={id} value={id}>{label}</option>)}</optgroup>)}</select></label>
      <header className="admin-page-header"><div><p className="admin-breadcrumb">Панель администратора <span aria-hidden="true">/</span> {selected.title}</p><h1>{selected.title}</h1><p>{selected.description}</p></div></header>
      {Object.entries(sections).map(([id, section]) => <div className="admin-section" key={id} hidden={active !== id}>{section.content}</div>)}
    </main>
  </div>;
}
