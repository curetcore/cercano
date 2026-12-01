"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/lib/db";
import { appUrl } from "@/lib/email";
import { requireWorkspace } from "@/lib/session";
import { priceIdFor, stripe } from "@/lib/stripe";

const checkoutSchema = z.object({ plan: z.enum(["STARTER", "TEAM"]) });

/** Busca el cliente de Stripe del espacio de trabajo y lo crea la primera vez. */
async function ensureCustomer(workspace: { id: string; name: string; stripeCustomerId: string | null }, email: string) {
  if (workspace.stripeCustomerId) return workspace.stripeCustomerId;

  const customer = await stripe.customers.create(
    { email, name: workspace.name, metadata: { workspaceId: workspace.id } },
    // Dos clics rápidos no deben crear dos clientes.
    { idempotencyKey: `customer-${workspace.id}` },
  );
  await db.workspace.update({ where: { id: workspace.id }, data: { stripeCustomerId: customer.id } });
  return customer.id;
}

export async function startCheckout(formData: FormData): Promise<void> {
  const { user, workspace, role } = await requireWorkspace();
  if (role !== "OWNER") redirect("/settings/billing?error=owner-only");

  const { plan } = checkoutSchema.parse({ plan: formData.get("plan") });
  const customer = await ensureCustomer(workspace, user.email);

  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    customer,
    client_reference_id: workspace.id,
    line_items: [{ price: priceIdFor(plan), quantity: 1 }],
    subscription_data: { metadata: { workspaceId: workspace.id } },
    allow_promotion_codes: true,
    success_url: appUrl("/settings/billing?checkout=success"),
    cancel_url: appUrl("/settings/billing"),
  });

  if (!session.url) throw new Error("Stripe no devolvió una URL de Checkout");
  redirect(session.url);
}

export async function openBillingPortal(): Promise<void> {
  const { workspace, role } = await requireWorkspace();
  if (role !== "OWNER" || !workspace.stripeCustomerId) redirect("/settings/billing");

  const session = await stripe.billingPortal.sessions.create({
    customer: workspace.stripeCustomerId,
    return_url: appUrl("/settings/billing"),
  });
  redirect(session.url);
}
