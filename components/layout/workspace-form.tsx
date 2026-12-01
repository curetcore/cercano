"use client";

import { useActionState } from "react";
import { createWorkspace } from "@/lib/actions/workspace";
import { initialFormState } from "@/lib/form-state";
import { Field, Input } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";

export function WorkspaceForm() {
  const [state, action] = useActionState(createWorkspace, initialFormState);

  return (
    <form action={action} className="flex flex-col gap-4">
      <Field label="Nombre del espacio de trabajo" htmlFor="name" error={state.fieldErrors?.name} hint="Normalmente, el nombre de tu empresa.">
        <Input id="name" name="name" placeholder="Acme Inc." autoFocus required />
      </Field>
      <SubmitButton pendingLabel="Creando…">Crear espacio de trabajo</SubmitButton>
    </form>
  );
}
