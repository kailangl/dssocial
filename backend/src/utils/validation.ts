import { z } from "zod";
export const emailSchema = z.string().trim().toLowerCase().email().max(255);
export const passwordSchema = z.string().min(6).max(100);
/** Mídias: somente HTTPS (evita conteúdo misto) ou arquivo servido pelo próprio frontend ("/videos/aula.mp4"). */
export const urlSchema = z
  .string()
  .trim()
  .max(1000)
  .refine((v) => /^https:\/\/[^\s]+$/i.test(v) || /^\/[^\s/][^\s]*$/.test(v), {
    message: "Use uma URL https:// ou um caminho iniciado por /",
  });
export const dateStringSchema = z
  .string()
  .trim()
  .refine((v) => !Number.isNaN(Date.parse(v)), { message: "Data inválida." });
export const idSchema = z.coerce.number().int().positive();
export function body<T extends z.ZodTypeAny>(schema: T, value: unknown): z.infer<T> {
  return schema.parse(value);
}
