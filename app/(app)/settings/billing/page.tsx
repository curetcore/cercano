import type { Metadata } from "next";
import { PlanCard } from "@/components/billing/plan-card";
import { Button } from "@/components/ui/button";
import { openBillingPortal, startCheckout } from "@/lib/actions/billing";
import { formatDate } from "@/lib/format";
import { PAID_PLANS, PLANS, trialEndsAt } from "@/lib/plans";
import { requireWorkspace } from "@/lib/session";

export const metadata: Metadata = { title: "Cobros" };

export default async function BillingPage({
  searchParams,
}: {
  searchParams: Promise<{ checkout?: string; error?: string }>;
}) {
  const { workspace, role } = await requireWorkspace();
  const { checkout, error } = await searchParams;
  const isOwner = role === "OWNER";
  const plan = PLANS[workspace.plan];

  return (
    <div className="flex flex-col gap-6">
      {checkout === "success" ? (
        <p className="rounded-md bg-green-50 px-4 py-3 text-sm text-green-800">
          ¡Gracias! Tu plan se actualiza en cuanto Stripe confirma el pago, normalmente en pocos segundos.
        </p>
      ) : null}
      {error === "owner-only" ? (
        <p className="rounded-md bg-amber-50 px-4 py-3 text-sm text-amber-800">
          Solo los dueños del espacio de trabajo pueden cambiar el plan.
        </p>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg bg-white p-5 ring-1 ring-zinc-200">
        <div className="flex flex-col gap-1 text-sm">
          <span className="font-semibold text-zinc-900">Estás en {plan.name}</span>
          <span className="text-zinc-600">
            {workspace.plan === "TRIAL"
              ? `La prueba termina el ${formatDate(trialEndsAt(workspace.createdAt))}.`
              : workspace.currentPeriodEnd
                ? `Se renueva el ${formatDate(workspace.currentPeriodEnd)}.`
                : null}
            {workspace.subscriptionStatus === "past_due"
              ? " Tu último pago falló; actualiza tu tarjeta, por favor."
              : null}
          </span>
        </div>
        {isOwner && workspace.stripeCustomerId ? (
          <form action={openBillingPortal}>
            <Button type="submit" variant="secondary">
              Gestionar cobros
            </Button>
          </form>
        ) : null}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {PAID_PLANS.map((paid) => (
          <PlanCard
            key={paid.id}
            plan={paid}
            current={workspace.plan === paid.id}
            action={
              isOwner && workspace.plan !== paid.id && !workspace.stripeSubscriptionId ? (
                <form action={startCheckout}>
                  <input type="hidden" name="plan" value={paid.id} />
                  <Button type="submit" className="w-full">
                    Elegir {paid.name}
                  </Button>
                </form>
              ) : null
            }
          />
        ))}
      </div>
      {workspace.stripeSubscriptionId ? (
        <p className="text-sm text-zinc-500">Para cambiar de plan o cancelar, usa Gestionar cobros.</p>
      ) : null}
    </div>
  );
}
