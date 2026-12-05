import { z } from "zod";

export const ACTIVITY_TYPES = ["NOTE", "CALL", "EMAIL", "MEETING"] as const;

export const activitySchema = z.object({
  type: z.enum(ACTIVITY_TYPES).default("NOTE"),
  body: z.string({ error: "Escribe algo primero" }).min(1).max(5000),
});

/** A qué va unida una actividad: un contacto o un negocio, nunca ambos. */
export const activityTargetSchema = z.union([
  z.object({ contactId: z.string().min(1) }),
  z.object({ dealId: z.string().min(1) }),
]);

export type ActivityTarget = z.infer<typeof activityTargetSchema>;
