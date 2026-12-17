import { z } from "zod";

const text = z.string().trim().min(1).max(500);
const link = z.url().refine((value) => new URL(value).protocol === "https:");
export const siteDetailsSchema = z.object({
  phone: text.regex(/^[+\d ()-]+$/), email: z.email().max(254), hours: text,
  telegramUrl: link, telegramLabel: text, instagramUrl: link, bookingUrl: link,
  legalName: text, legalAddress: text, legalRegistration: text, legalAuthority: text,
  legalTaxNumber: text, legalAccount: text, legalBank: text,
});
export type SiteDetails = z.infer<typeof siteDetailsSchema>;
export const defaultSiteDetails: SiteDetails = {
  phone: "+375 (29) 788 79 92", email: "daruwell2007@gmail.com", hours: "10:00–19:30",
  telegramUrl: "https://t.me/dariiisav", telegramLabel: "@dariiisav",
  instagramUrl: "https://www.instagram.com/dariii.sav?stkn=c3lhaWM2MWFpMmZy", bookingUrl: "https://dikidi.net/1954760",
  legalName: "ИП Савич Дария Викторовна",
  legalAddress: "Беларусь, Брестская область, г. Барановичи, ул. Домейко, дом 6, кв. 17",
  legalRegistration: "№ 291937817 от 09.09.2026", legalAuthority: "Барановичский горисполком",
  legalTaxNumber: "291937817", legalAccount: "BY28POIS30130188864001933001", legalBank: "ОАО «Паритетбанк» · БИК: POISBY2X",
};
export const siteDetailsLabels: Record<keyof SiteDetails, string> = {
  phone: "Телефон", email: "Электронная почта", hours: "Режим работы", telegramUrl: "Ссылка Telegram", telegramLabel: "Подпись Telegram", instagramUrl: "Ссылка Instagram", bookingUrl: "Общая ссылка для записи", legalName: "Имя или наименование исполнителя", legalAddress: "Юридический адрес", legalRegistration: "Свидетельство о регистрации", legalAuthority: "Орган регистрации", legalTaxNumber: "УНП", legalAccount: "Расчётный счёт", legalBank: "Банк и БИК",
};
