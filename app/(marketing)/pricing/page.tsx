import type { Metadata } from "next";
import { PlanCard } from "@/components/billing/plan-card";
import { ButtonLink } from "@/components/ui/button";
import { PAID_PLANS, TRIAL_DAYS } from "@/lib/plans";

export const metadata: Metadata = {
  title: "Precios",
  description: "Un solo precio mensual por equipo. Sin cuentas por puesto.",
};

const questions = [
  {
    q: "¿Necesito una tarjeta para probarlo?",
    a: `No. Cada espacio de trabajo empieza con una prueba de ${TRIAL_DAYS} días. Elige un plan cuando quieras.`,
  },
  {
    q: "¿Qué pasa cuando termina la prueba?",
    a: "No se borra nada. Puedes seguir viéndolo todo, pero te quedas con los límites de la prueba hasta que elijas un plan.",
  },
  {
    q: "¿Puedo cancelar cuando quiera?",
    a: "Sí. Cancela desde Ajustes → Cobros y conservas tu plan hasta el final del período que pagaste.",
  },
];

export default function PricingPage() {
  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-16 px-4 py-20 lg:px-8">
      <div className="flex flex-col items-center gap-3 text-center">
        <h1 className="text-4xl font-semibold tracking-tight text-zinc-900">Precios simples para equipos pequeños</h1>
        <p className="max-w-lg text-lg/8 text-zinc-600">
          Un solo precio por espacio de trabajo. Empieza con una prueba gratis de {TRIAL_DAYS} días, sin tarjeta.
        </p>
      </div>
      <div className="grid gap-6 md:grid-cols-2">
        {PAID_PLANS.map((plan) => (
          <PlanCard
            key={plan.id}
            plan={plan}
            action={
              <ButtonLink href="/sign-in" className="w-full" variant={plan.id === "TEAM" ? "primary" : "secondary"}>
                Empezar prueba gratis
              </ButtonLink>
            }
          />
        ))}
      </div>
      <dl className="flex flex-col gap-8">
        {questions.map((item) => (
          <div key={item.q} className="flex flex-col gap-1">
            <dt className="text-base font-semibold text-zinc-900">{item.q}</dt>
            <dd className="text-sm/6 text-zinc-600">{item.a}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
