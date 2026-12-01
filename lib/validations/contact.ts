import { z } from "zod";

export const contactSchema = z.object({
  firstName: z.string({ error: "El nombre es obligatorio" }).min(1).max(80),
  lastName: z.string().max(80).optional(),
  email: z.email({ error: "Escribe un correo válido" }).optional(),
  phone: z.string().max(40).optional(),
  title: z.string().max(80).optional(),
  companyId: z.string().optional(),
});

export type ContactInput = z.infer<typeof contactSchema>;
