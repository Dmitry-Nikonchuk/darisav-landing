import { z } from "zod";
import { coursePhotoSchema } from "@/lib/course-photo";

const text = z.string().max(8000);
const image = z.union([z.literal(""), z.string().regex(/^\/uploads\/[a-f0-9-]{36}\.(jpg|png|webp)$/)]);
export const additionalCourseSchema = z.object({
  id: z.uuid(),
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(120).optional(),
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

const transliteration: Record<string, string> = {
  а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ё: "e", ж: "zh", з: "z", и: "i", й: "y", к: "k", л: "l", м: "m", н: "n", о: "o", п: "p", р: "r", с: "s", т: "t", у: "u", ф: "f", х: "kh", ц: "ts", ч: "ch", ш: "sh", щ: "shch", ъ: "", ы: "y", ь: "", э: "e", ю: "yu", я: "ya",
};

export function assignCourseSlugs(courses: AdditionalCourse[]): AdditionalCourse[] {
  const used = new Set(["blonde", "base", ...courses.flatMap((course) => course.slug ? [course.slug] : [])]);
  return courses.map((course) => {
    if (course.slug) return course;
    const base = [...course.title.toLowerCase()].map((char) => transliteration[char] ?? char).join("")
      .normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 100).replace(/-+$/g, "") || "course";
    let slug = base;
    let suffix = 2;
    while (used.has(slug)) slug = `${base}-${suffix++}`;
    used.add(slug);
    return { ...course, slug };
  });
}
