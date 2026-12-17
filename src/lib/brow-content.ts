import { z } from "zod";
import { baseCourseFaq, baseCourseBenefits, baseCourseModules, baseCourseTariffs, baseCourseReviews, studentWorkImages } from "@/lib/brow-defaults";
const text = z.string().max(8000);
const image = z.union([z.literal(""), z.string().regex(/^\/(?:images\/[a-zA-Z0-9_./-]+|uploads\/[a-f0-9-]{36}\.(?:jpg|png|webp))$/)]);
export const browContentSchema = z.object({
  published: z.boolean(), deleted: z.boolean().default(false), title: z.string().trim().min(1).max(200), eyebrow: text, subtitle: text, description: text, intro: text, benefitsNote: text, image, imageAlt: text,
  bookingUrl: z.union([z.literal(""), z.url().refine((value) => new URL(value).protocol === "https:")]),
  metadata: z.array(text).max(20), benefits: z.array(text).max(100),
  modules: z.array(z.object({ title: text, items: z.array(text).max(100) })).max(100),
  tariffs: z.array(z.object({ name: text, price: text, demoModels: text, practice: text, extras: z.array(text).max(100) })).max(100),
  faq: z.array(z.object({ question: text, answer: text })).max(100), reviews: z.array(text).max(100),
  photos: z.array(z.object({ src: image, alt: text })).max(100),
});
export type BrowContent = z.infer<typeof browContentSchema>;
export const defaultBrowContent: BrowContent = {
  published: true, deleted: false, title: "Brow Stylist", eyebrow: "Базовый курс · Для старта", subtitle: "Самый важный курс в начале карьеры", description: "От уверенной работы с бровями до готового портфолио и понимания, как находить клиентов.",
  intro: "Курс для тех, кто хочет попробовать себя в новой сфере, начать своё дело в beauty, любит саморазвитие или хочет уверенно вернуться к профессии после неудачного обучения.",
  benefitsNote: "Имея у себя все эти знания и информацию вы легко сможете продвигаться, набирать клиентскую базу, растить из себя эксперта и конечно приумножать свой доход всё больше и больше",
  image: "/images/portfolio-brows.jpg", imageAlt: "Профессионально оформленные брови", bookingUrl: "https://t.me/dariiisav", metadata: ["Теория и практика", "Поддержка наставника"],
  benefits: [...baseCourseBenefits], modules: baseCourseModules.map((m) => ({ title: m.title, items: [...m.items] })), tariffs: baseCourseTariffs.map((t) => ({ ...t, extras: [...t.extras] })), faq: baseCourseFaq.map((f) => ({ ...f })), reviews: [...baseCourseReviews], photos: studentWorkImages.map((p) => ({ ...p })),
};
