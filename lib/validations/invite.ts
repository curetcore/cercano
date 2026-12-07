import { z } from "zod";

export const inviteSchema = z.object({
  email: z.email({ error: "Escribe un correo válido" }).transform((email) => email.toLowerCase()),
  role: z.enum(["OWNER", "MEMBER"]).default("MEMBER"),
});
