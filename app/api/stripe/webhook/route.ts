import type Stripe from "stripe";
import { syncSubscription } from "@/lib/billing";
import { env } from "@/lib/env";
import { stripe } from "@/lib/stripe";

export async function POST(request: Request) {
  const signature = request.headers.get("stripe-signature");
  if (!signature) {
    return Response.json({ error: "Falta la firma" }, { status: 400 });
  }

  // La firma se calcula sobre el cuerpo crudo, así que se lee como texto.
  const body = await request.text();
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, signature, env.STRIPE_WEBHOOK_SECRET);
  } catch (error) {
    console.warn("[stripe] firma de webhook inválida", error);
    return Response.json({ error: "Firma inválida" }, { status: 400 });
  }

  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object;
      if (session.mode === "subscription" && session.subscription) {
        const subscriptionId =
          typeof session.subscription === "string" ? session.subscription : session.subscription.id;
        await syncSubscription(subscriptionId, session.client_reference_id);
      }
      break;
    }
    case "customer.subscription.created":
    case "customer.subscription.updated":
    case "customer.subscription.deleted":
      await syncSubscription(event.data.object.id);
      break;
    default:
      // Todo lo demás se acusa de recibido y se ignora.
      break;
  }

  return Response.json({ received: true });
}
