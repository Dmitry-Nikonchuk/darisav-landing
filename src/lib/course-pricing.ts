import { z } from "zod";

export const defaultBlondeFormulaAmount = "25.00";
export const courseAmountSchema = z.string().trim()
  .regex(/^\d{1,8}(?:[.,]\d{1,2})?$/)
  .transform((value) => Number(value.replace(",", ".")).toFixed(2))
  .refine((value) => Number(value) > 0);

export function formatCourseAmount(amount: string, currency: string) {
  const parsed = courseAmountSchema.parse(amount);
  return `${new Intl.NumberFormat("ru-RU", {
    minimumFractionDigits: parsed.endsWith(".00") ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(Number(parsed))} ${currency}`;
}
