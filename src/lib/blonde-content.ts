import { z } from "zod";
import { defaultBlondeReviews, defaultCourseFaq, defaultCourseTopics } from "@/lib/blonde-defaults";
import { coursePhotoSchema } from "@/lib/course-photo";
import { courseAmountSchema, defaultBlondeFormulaAmount } from "@/lib/course-pricing";
const text = z.string().max(8000);
export const blondeContentSchema = z.object({
  title: text, eyebrow: text, subtitle: text, description: text, intro: text, access: text,
  image: z.union([z.literal(""), z.string().regex(/^\/(?:images\/[a-zA-Z0-9_./-]+|uploads\/[a-f0-9-]{36}\.(?:jpg|png|webp))$/)]),
  imageAlt: text, metadata: z.array(text).max(20), audience: z.array(text).max(100),
  lessons: z.array(z.object({ title: text, topics: text, result: text })).max(100),
  faq: z.array(z.object({ question: text, answer: text })).max(100), reviews: z.array(text).max(100),
  photos: z.array(coursePhotoSchema).max(100).default([]),
  price: courseAmountSchema.default(defaultBlondeFormulaAmount),
});
export type BlondeContent = z.infer<typeof blondeContentSchema>;
export const defaultBlondeContent: BlondeContent = {
  title: "Blonde Formula", eyebrow: "Повышение квалификации · Онлайн", subtitle: "Осветление бровей от А до Я",
  description: "Техники, химия и системная практика для чистого результата без желтизны и ошибок.",
  intro: "Внедрите в свою работу мои техники и советы — и смотрите, как растут ваша экспертность и клиентская база. Внутри видеоуроки с теорией и практикой, а также файлы с конспектами.",
  access: "Доступ к урокам навсегда. Информация обновляется: платите один раз и оставайтесь в курсе актуальных техник.",
  image: "/images/course-blonde-brow.jpg", imageAlt: "Светлая бровь и голубой глаз блондинки", metadata: ["8 видеоуроков", "Доступ навсегда"],
  audience: ["Начинающим мастерам, которые ещё не знакомы с осветлением бровей", "Практикующим мастерам, которым нужны новые актуальные техники", "Креативным мастерам"],
  lessons: defaultCourseTopics.map((item) => ({ ...item })), faq: defaultCourseFaq.map((item) => ({ ...item })), reviews: [...defaultBlondeReviews], photos: [], price: defaultBlondeFormulaAmount,
};
