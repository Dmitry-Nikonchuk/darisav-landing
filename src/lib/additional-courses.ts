import { z } from "zod";
import { coursePhotoSchema } from "@/lib/course-photo";

const text = z.string().max(8000);
const image = z.union([z.literal(""), z.string().regex(/^\/uploads\/[a-f0-9-]{36}\.(jpg|png|webp)$/)]);
export const additionalCourseSchema = z.object({
  id: z.uuid(),
  title: z.string().trim().min(1).max(200),
  subtitle: text,
  description: text,
  benefits: text,
  program: text,
  tariffs: text,
  faq: text,
  reviews: text,
  image,
  imageAlt: z.string().max(300),
  photos: z.array(coursePhotoSchema).max(100).default([]),
  bookingUrl: z.union([z.literal(""), z.url().refine((value) => new URL(value).protocol === "https:")]),
  published: z.boolean(),
});
export const additionalCoursesSchema = z.array(additionalCourseSchema).max(100).refine((courses) => new Set(courses.map((course) => course.id)).size === courses.length);
export type AdditionalCourse = z.infer<typeof additionalCourseSchema>;
export function newAdditionalCourse(): AdditionalCourse {
  return { id: crypto.randomUUID(), title: "", subtitle: "", description: "", benefits: "", program: "", tariffs: "", faq: "", reviews: "", image: "", imageAlt: "", photos: [], bookingUrl: "", published: false };
}
