"use client";

import { useActionState } from "react";
import { initialFormState, type FormState } from "@/lib/form-state";
import { contactName } from "@/lib/format";
import { STAGE_LABELS, STAGES } from "@/lib/pipeline";
import { ButtonLink } from "@/components/ui/button";
import { Field, Input, Select } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";

type DealFormProps = {
  action: (prev: FormState, formData: FormData) => Promise<FormState>;
  cancelHref: string;
  contacts: { id: string; firstName: string; lastName: string | null }[];
  companies: { id: string; name: string }[];
  /** La etapa se elige solo al crear; los negocios existentes se mueven desde su página. */
  showStage?: boolean;
  defaults?: {
    title: string;
    valueCents: number;
    expectedCloseDate: Date | null;
    contactId: string | null;
    companyId: string | null;
  };
};

export function DealForm({ action, cancelHref, contacts, companies, showStage, defaults }: DealFormProps) {
  const [state, formAction] = useActionState(action, initialFormState);
  const errors = state.fieldErrors ?? {};

  return (
    <form action={formAction} className="flex max-w-xl flex-col gap-5">
      {state.error ? <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{state.error}</p> : null}
      <Field label="Nombre del negocio" htmlFor="title" error={errors.title}>
        <Input id="title" name="title" defaultValue={defaults?.title} placeholder="Plan anual para Acme" required />
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Valor (USD)" htmlFor="value" error={errors.value}>
          <Input
            id="value"
            name="value"
            type="number"
            min="0"
            step="1"
            defaultValue={defaults ? defaults.valueCents / 100 : ""}
            required
          />
        </Field>
        <Field label="Cierre previsto" htmlFor="expectedCloseDate" error={errors.expectedCloseDate}>
          <Input
            id="expectedCloseDate"
            name="expectedCloseDate"
            type="date"
            defaultValue={defaults?.expectedCloseDate?.toISOString().slice(0, 10) ?? ""}
          />
        </Field>
      </div>
      {showStage ? (
        <Field label="Etapa" htmlFor="stage" error={errors.stage}>
          <Select id="stage" name="stage" defaultValue="LEAD">
            {STAGES.map((stage) => (
              <option key={stage} value={stage}>
                {STAGE_LABELS[stage]}
              </option>
            ))}
          </Select>
        </Field>
      ) : null}
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Contacto" htmlFor="contactId" error={errors.contactId}>
          <Select id="contactId" name="contactId" defaultValue={defaults?.contactId ?? ""}>
            <option value="">Ninguno</option>
            {contacts.map((contact) => (
              <option key={contact.id} value={contact.id}>
                {contactName(contact)}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Empresa" htmlFor="companyId" error={errors.companyId}>
          <Select id="companyId" name="companyId" defaultValue={defaults?.companyId ?? ""}>
            <option value="">Ninguna</option>
            {companies.map((company) => (
              <option key={company.id} value={company.id}>
                {company.name}
              </option>
            ))}
          </Select>
        </Field>
      </div>
      <div className="flex gap-2">
        <SubmitButton>Guardar deal</SubmitButton>
        <ButtonLink href={cancelHref} variant="ghost">
          Cancelar
        </ButtonLink>
      </div>
    </form>
  );
}
