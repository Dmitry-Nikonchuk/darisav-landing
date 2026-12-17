import { z } from "zod";

export const coursePhotoSchema = z.object({
  src: z.string().regex(/^\/(?:images\/[a-zA-Z0-9_./-]+|uploads\/[a-f0-9-]{36}\.(?:jpg|png|webp))$/),
  alt: z.string().max(8000),
});
export type CoursePhoto = z.infer<typeof coursePhotoSchema>;
