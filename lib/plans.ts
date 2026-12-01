/**
 * Los planes y sus límites. Los precios viven en Stripe; este archivo solo sabe qué permite
 * cada plan, para mostrarlo en la página de precios y comprobarlo antes de escribir.
 */

export type PlanId = "TRIAL" | "STARTER" | "TEAM";

export type Plan = {
  id: PlanId;
  name: string;
  /** Precio mensual en dólares estadounidenses, para mostrar. Null en la prueba. */
  monthlyPrice: number | null;
  seats: number;
  contacts: number;
  highlights: string[];
};

export const TRIAL_DAYS = 14;

export const PLANS: Record<PlanId, Plan> = {
  TRIAL: {
    id: "TRIAL",
    name: "Prueba",
    monthlyPrice: null,
    seats: 2,
    contacts: 250,
    highlights: [`${TRIAL_DAYS} días para probarlo todo`, "2 personas", "250 contactos"],
  },
  STARTER: {
    id: "STARTER",
    name: "Starter",
    monthlyPrice: 19,
    seats: 3,
    contacts: 2_000,
    highlights: ["Hasta 3 personas", "2,000 contactos", "Tablero de embudo", "Seguimientos por correo"],
  },
  TEAM: {
    id: "TEAM",
    name: "Equipo",
    monthlyPrice: 49,
    seats: 10,
    contacts: 20_000,
    highlights: ["Hasta 10 personas", "20,000 contactos", "Todo lo de Starter", "Soporte prioritario"],
  },
};

export const PAID_PLANS = [PLANS.STARTER, PLANS.TEAM] as const;

/** Los puestos cuentan a los miembros actuales más las invitaciones que aún no se aceptan. */
export function canAddSeat(plan: PlanId, usage: { members: number; pendingInvites: number }): boolean {
  return usage.members + usage.pendingInvites < PLANS[plan].seats;
}

export function canAddContacts(plan: PlanId, current: number, adding = 1): boolean {
  return current + adding <= PLANS[plan].contacts;
}

export function trialEndsAt(createdAt: Date): Date {
  return new Date(createdAt.getTime() + TRIAL_DAYS * 24 * 60 * 60 * 1000);
}

export function isTrialOver(workspace: { plan: PlanId; createdAt: Date }, now: Date): boolean {
  return workspace.plan === "TRIAL" && now >= trialEndsAt(workspace.createdAt);
}

/** Estados de suscripción de Stripe que todavía dan acceso al plan pagado. */
const ACTIVE_STATUSES = new Set(["active", "trialing", "past_due"]);

/**
 * En qué plan debe estar un espacio de trabajo según su suscripción de Stripe. Los precios
 * desconocidos y las suscripciones terminadas vuelven a los límites del plan de prueba.
 */
export function planForSubscription(
  subscription: { status: string; priceId: string | null } | null,
  prices: { starter: string; team: string },
): PlanId {
  if (!subscription || !ACTIVE_STATUSES.has(subscription.status)) return "TRIAL";
  if (subscription.priceId === prices.starter) return "STARTER";
  if (subscription.priceId === prices.team) return "TEAM";
  return "TRIAL";
}
