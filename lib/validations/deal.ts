import { z } from "zod";
import { STAGES } from "@/lib/pipeline";

export const dealSchema = z.object({
  title: z.string({ error: "Ponle un nombre al negocio" }).min(1).max(120),
  // Se escribe en dólares, se guarda en centavos.
  value: z.coerce
    .number({ error: "Escribe un monto" })
    .min(0, "El monto no puede ser negativo")
    .max(10_000_000, "Eso es más de lo que admitimos")
    .transform((dollars) => Math.round(dollars * 100)),
  stage: z.enum(STAGES).default("LEAD"),
  expectedCloseDate: z.iso
    .date({ error: "Elige una fecha" })
    .transform((value) => new Date(`${value}T00:00:00Z`))
    .optional(),
  contactId: z.string().optional(),
  companyId: z.string().optional(),
});

export const stageSchema = z.enum(STAGES);

export type DealInput = z.infer<typeof dealSchema>;
