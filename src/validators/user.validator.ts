import { z } from "zod";

export const userSchema = z.object({
  name: z.string().min(2, "Nome deve ter ao menos 2 caracteres."),
  email: z.string().email("Email inválido."),
  password: z
    .string()
    .min(8, "Senha deve ter ao menos 8 caracteres.")
    .regex(/[a-z]/, "Senha deve conter letra minúscula.")
    .regex(/[A-Z]/, "Senha deve conter letra maiúscula.")
    .regex(/[0-9]/, "Senha deve conter número.")
    .regex(/[^A-Za-z0-9]/, "Senha deve conter símbolo."),
});

export const loginSchema = z.object({
  email: z.string().email("Email inválido."),
  password: z.string().min(1, "Senha é obrigatória."),
});
