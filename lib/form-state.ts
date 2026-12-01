import { z } from "zod";

/** Lo que una server action le devuelve al formulario que la llamó. */
export type FormState = {
  ok?: boolean;
  error?: string;
  fieldErrors?: Record<string, string[] | undefined>;
};

export const initialFormState: FormState = {};

export function invalid(error: z.ZodError): FormState {
  return { fieldErrors: z.flattenError(error).fieldErrors };
}

/** Convierte un FormData en un objeto plano, con los textos vacíos como undefined. */
export function formValues(formData: FormData): Record<string, string | undefined> {
  const values: Record<string, string | undefined> = {};
  for (const [key, value] of formData.entries()) {
    if (typeof value === "string") {
      const trimmed = value.trim();
      values[key] = trimmed === "" ? undefined : trimmed;
    }
  }
  return values;
}
