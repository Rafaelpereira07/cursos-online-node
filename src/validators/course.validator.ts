import { z } from "zod";

export const createCourseSchema = z.object({
  title: z.string().min(3, "Título deve ter ao menos 3 caracteres."),
  description: z.string().optional(),
  price: z.number().positive("Preço deve ser maior que zero."),
});
