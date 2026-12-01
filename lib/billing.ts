import "server-only";
import type Stripe from "stripe";
import { db } from "@/lib/db";
import { planForSubscription } from "@/lib/plans";
import { STRIPE_PRICES, stripe } from "@/lib/stripe";

/**
 * Copia el estado actual de una suscripción desde Stripe a su espacio de trabajo.
 * Los webhooks pueden llegar en desorden, así que esto siempre vuelve a leer la suscripción
 * desde Stripe en vez de confiar en el contenido del evento.
 */
export async function syncSubscription(subscriptionId: string, workspaceIdHint?: string | null): Promise<void> {
  const subscription = await stripe.subscriptions.retrieve(subscriptionId);
  const customerId = typeof subscription.customer === "string" ? subscription.customer : subscription.customer.id;
  const workspaceId = subscription.metadata.workspaceId ?? workspaceIdHint ?? null;

  const workspace = await db.workspace.findFirst({
    where: workspaceId ? { id: workspaceId } : { stripeCustomerId: customerId },
    select: { id: true },
  });
  if (!workspace) {
    console.warn("[stripe] no hay espacio de trabajo para la suscripción", subscription.id);
    return;
  }

  const item: Stripe.SubscriptionItem | undefined = subscription.items.data[0];
  const ended = subscription.status === "canceled" || subscription.status === "incomplete_expired";

  await db.workspace.update({
    where: { id: workspace.id },
    data: {
      plan: planForSubscription({ status: subscription.status, priceId: item?.price.id ?? null }, STRIPE_PRICES),
      stripeCustomerId: customerId,
      stripeSubscriptionId: ended ? null : subscription.id,
      subscriptionStatus: subscription.status,
      currentPeriodEnd: item ? new Date(item.current_period_end * 1000) : null,
    },
  });
}
