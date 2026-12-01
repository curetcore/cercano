import { z } from "zod";

export const workspaceSchema = z.object({
  name: z.string({ error: "Ponle un nombre a tu espacio de trabajo" }).min(2, "Al menos 2 caracteres").max(60),
});

export type WorkspaceInput = z.infer<typeof workspaceSchema>;
