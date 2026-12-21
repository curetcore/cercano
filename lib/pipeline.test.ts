import { describe, expect, it } from "vitest";
import {
  averageTimeInStage,
  groupByStage,
  OPEN_STAGES,
  pipelineValue,
  planStageMove,
  weightedForecast,
  withDealMoved,
  wonInMonth,
} from "./pipeline";

const DAY = 24 * 60 * 60 * 1000;

describe("averageTimeInStage", () => {
  const at = (day: number) => new Date(Date.UTC(2026, 11, day));

  it("promedia las estancias terminadas de cada etapa", () => {
    const result = averageTimeInStage([
      { dealId: "a", toStage: "LEAD", createdAt: at(1) },
      { dealId: "a", toStage: "QUALIFIED", createdAt: at(3) },
      { dealId: "b", toStage: "LEAD", createdAt: at(1) },
      { dealId: "b", toStage: "QUALIFIED", createdAt: at(5) },
    ]);
    expect(result.LEAD).toEqual({ averageMs: 3 * DAY, count: 2 });
  });

  it("no cuenta la etapa en la que un negocio sigue hoy", () => {
    const result = averageTimeInStage([
      { dealId: "a", toStage: "LEAD", createdAt: at(1) },
      { dealId: "a", toStage: "QUALIFIED", createdAt: at(2) },
    ]);
    expect(result.LEAD).toEqual({ averageMs: DAY, count: 1 });
    expect(result.QUALIFIED).toBeNull();
  });

  it("ordena los cambios por fecha aunque lleguen desordenados", () => {
    const result = averageTimeInStage([
      { dealId: "a", toStage: "PROPOSAL", createdAt: at(10) },
      { dealId: "a", toStage: "QUALIFIED", createdAt: at(4) },
      { dealId: "a", toStage: "WON", createdAt: at(12) },
    ]);
    expect(result.QUALIFIED).toEqual({ averageMs: 6 * DAY, count: 1 });
    expect(result.PROPOSAL).toEqual({ averageMs: 2 * DAY, count: 1 });
  });

  it("no mide las etapas cerradas, aunque el negocio se reabra", () => {
    const result = averageTimeInStage([
      { dealId: "a", toStage: "LOST", createdAt: at(1) },
      { dealId: "a", toStage: "LEAD", createdAt: at(9) },
    ]);
    expect(result.LOST).toBeNull();
    expect(result.WON).toBeNull();
  });

  it("devuelve todas las etapas en null sin cambios", () => {
    const result = averageTimeInStage([]);
    expect(OPEN_STAGES.map((stage) => result[stage])).toEqual([null, null, null]);
  });
});

describe("pipelineValue", () => {
  it("suma solo los negocios abiertos", () => {
    const deals = [
      { stage: "LEAD" as const, valueCents: 100_00 },
      { stage: "PROPOSAL" as const, valueCents: 250_00 },
      { stage: "WON" as const, valueCents: 1_000_00 },
      { stage: "LOST" as const, valueCents: 500_00 },
    ];
    expect(pipelineValue(deals)).toBe(350_00);
  });

  it("es cero con el embudo vacío", () => {
    expect(pipelineValue([])).toBe(0);
  });
});

describe("weightedForecast", () => {
  it("pondera cada negocio abierto según su etapa", () => {
    const deals = [
      { stage: "LEAD" as const, valueCents: 1_000_00 }, // 10% → 100
      { stage: "QUALIFIED" as const, valueCents: 1_000_00 }, // 30% → 300
      { stage: "PROPOSAL" as const, valueCents: 1_000_00 }, // 60% → 600
    ];
    expect(weightedForecast(deals)).toBe(1_000_00);
  });

  it("deja fuera los negocios ganados y perdidos; ya no son un pronóstico", () => {
    const deals = [
      { stage: "WON" as const, valueCents: 5_000_00 },
      { stage: "LOST" as const, valueCents: 5_000_00 },
      { stage: "PROPOSAL" as const, valueCents: 100_00 },
    ];
    expect(weightedForecast(deals)).toBe(60_00);
  });

  it("redondea a centavos enteros", () => {
    expect(weightedForecast([{ stage: "LEAD", valueCents: 5 }])).toBe(1);
  });
});

describe("groupByStage", () => {
  it("conserva todas las etapas, incluso las vacías", () => {
    const groups = groupByStage([{ id: "a", stage: "QUALIFIED" as const }]);
    expect(Object.keys(groups)).toEqual(["LEAD", "QUALIFIED", "PROPOSAL", "WON", "LOST"]);
    expect(groups.QUALIFIED).toHaveLength(1);
    expect(groups.LEAD).toEqual([]);
  });
});

describe("withDealMoved", () => {
  const deals = [
    { id: "a", stage: "LEAD" as const, title: "Uno" },
    { id: "b", stage: "QUALIFIED" as const, title: "Dos" },
  ];

  it("mueve solo el negocio indicado y conserva el resto de sus datos", () => {
    expect(withDealMoved(deals, "a", "PROPOSAL")).toEqual([
      { id: "a", stage: "PROPOSAL", title: "Uno" },
      { id: "b", stage: "QUALIFIED", title: "Dos" },
    ]);
  });

  it("no toca la lista original", () => {
    withDealMoved(deals, "a", "WON");
    expect(deals[0]?.stage).toBe("LEAD");
  });

  it("deja la lista igual si el negocio no está", () => {
    expect(withDealMoved(deals, "zzz", "WON")).toEqual(deals);
  });
});

describe("planStageMove", () => {
  const now = new Date("2026-11-20T15:00:00Z");

  it("devuelve null cuando la etapa no cambia", () => {
    expect(planStageMove({ stage: "LEAD", closedAt: null }, "LEAD", now)).toBeNull();
  });

  it("marca closedAt cuando un negocio se gana", () => {
    expect(planStageMove({ stage: "PROPOSAL", closedAt: null }, "WON", now)).toEqual({
      stage: "WON",
      closedAt: now,
    });
  });

  it("marca closedAt cuando un negocio se pierde", () => {
    expect(planStageMove({ stage: "LEAD", closedAt: null }, "LOST", now)?.closedAt).toEqual(now);
  });

  it("borra closedAt cuando un negocio cerrado se reabre", () => {
    const closed = new Date("2026-10-01T00:00:00Z");
    expect(planStageMove({ stage: "LOST", closedAt: closed }, "QUALIFIED", now)).toEqual({
      stage: "QUALIFIED",
      closedAt: null,
    });
  });
});

describe("wonInMonth", () => {
  const now = new Date("2026-11-20T15:00:00Z");

  it("cuenta los negocios ganados en el mes actual", () => {
    const deals = [
      { stage: "WON" as const, valueCents: 500_00, closedAt: new Date("2026-11-02T10:00:00Z") },
      { stage: "WON" as const, valueCents: 300_00, closedAt: new Date("2026-11-30T23:59:00Z") },
      { stage: "WON" as const, valueCents: 900_00, closedAt: new Date("2026-10-31T23:59:00Z") },
      { stage: "LOST" as const, valueCents: 100_00, closedAt: new Date("2026-11-05T10:00:00Z") },
      { stage: "PROPOSAL" as const, valueCents: 100_00, closedAt: null },
    ];
    expect(wonInMonth(deals, now)).toEqual({ count: 2, valueCents: 800_00 });
  });

  it("ignora el mismo mes de otro año", () => {
    const deals = [{ stage: "WON" as const, valueCents: 100_00, closedAt: new Date("2025-11-10T00:00:00Z") }];
    expect(wonInMonth(deals, now)).toEqual({ count: 0, valueCents: 0 });
  });
});
