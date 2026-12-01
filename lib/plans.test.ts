import { describe, expect, it } from "vitest";
import { canAddContacts, canAddSeat, isTrialOver, planForSubscription, trialEndsAt } from "./plans";

describe("canAddSeat", () => {
  it("permite un puesto mientras no se llega al límite", () => {
    expect(canAddSeat("STARTER", { members: 2, pendingInvites: 0 })).toBe(true);
  });

  it("cuenta las invitaciones pendientes como puestos", () => {
    expect(canAddSeat("STARTER", { members: 2, pendingInvites: 1 })).toBe(false);
  });

  it("se detiene en los dos puestos de la prueba", () => {
    expect(canAddSeat("TRIAL", { members: 1, pendingInvites: 0 })).toBe(true);
    expect(canAddSeat("TRIAL", { members: 2, pendingInvites: 0 })).toBe(false);
  });

  it("le da diez puestos al plan Equipo", () => {
    expect(canAddSeat("TEAM", { members: 9, pendingInvites: 0 })).toBe(true);
    expect(canAddSeat("TEAM", { members: 10, pendingInvites: 0 })).toBe(false);
  });
});

describe("canAddContacts", () => {
  it("permite llenar el plan justo hasta el límite", () => {
    expect(canAddContacts("TRIAL", 249)).toBe(true);
    expect(canAddContacts("TRIAL", 250)).toBe(false);
  });

  it("comprueba un lote completo de una vez", () => {
    expect(canAddContacts("STARTER", 1_990, 10)).toBe(true);
    expect(canAddContacts("STARTER", 1_990, 11)).toBe(false);
  });
});

describe("prueba", () => {
  const created = new Date("2026-11-01T12:00:00Z");

  it("termina catorce días después de crear el espacio de trabajo", () => {
    expect(trialEndsAt(created).toISOString()).toBe("2026-11-15T12:00:00.000Z");
  });

  it("solo termina para espacios de trabajo que siguen en el plan de prueba", () => {
    const later = new Date("2026-11-20T00:00:00Z");
    expect(isTrialOver({ plan: "TRIAL", createdAt: created }, later)).toBe(true);
    expect(isTrialOver({ plan: "STARTER", createdAt: created }, later)).toBe(false);
    expect(isTrialOver({ plan: "TRIAL", createdAt: created }, new Date("2026-11-10T00:00:00Z"))).toBe(false);
  });
});

describe("planForSubscription", () => {
  const prices = { starter: "price_starter", team: "price_team" };

  it("asigna su plan a las suscripciones activas", () => {
    expect(planForSubscription({ status: "active", priceId: "price_starter" }, prices)).toBe("STARTER");
    expect(planForSubscription({ status: "trialing", priceId: "price_team" }, prices)).toBe("TEAM");
  });

  it("mantiene el plan mientras se reintenta un pago", () => {
    expect(planForSubscription({ status: "past_due", priceId: "price_team" }, prices)).toBe("TEAM");
  });

  it("vuelve a los límites de prueba cuando la suscripción termina", () => {
    expect(planForSubscription({ status: "canceled", priceId: "price_team" }, prices)).toBe("TRIAL");
    expect(planForSubscription({ status: "unpaid", priceId: "price_team" }, prices)).toBe("TRIAL");
    expect(planForSubscription(null, prices)).toBe("TRIAL");
  });

  it("no da un plan por un precio desconocido", () => {
    expect(planForSubscription({ status: "active", priceId: "price_other" }, prices)).toBe("TRIAL");
  });
});
