import { z } from "zod";

export const reminderSchema = z
  .object({
    title: z.string({ error: "¿A qué le quieres dar seguimiento?" }).min(1).max(200),
    when: z.enum(["tomorrow", "in-3-days", "next-week", "custom"]).default("tomorrow"),
    dueOn: z.iso.date({ error: "Elige una fecha" }).optional(),
    contactId: z.string().optional(),
    dealId: z.string().optional(),
  })
  .refine((value) => value.when !== "custom" || value.dueOn !== undefined, {
    path: ["dueOn"],
    message: "Elige una fecha",
  });

export type ReminderInput = z.infer<typeof reminderSchema>;
