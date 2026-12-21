import type { DealStage } from "@/lib/generated/prisma/enums";

export const STAGES: readonly DealStage[] = ["LEAD", "QUALIFIED", "PROPOSAL", "WON", "LOST"];

export const STAGE_LABELS: Record<DealStage, string> = {
  LEAD: "Prospecto",
  QUALIFIED: "Calificado",
  PROPOSAL: "Propuesta",
  WON: "Ganado",
  LOST: "Perdido",
};

/** Probabilidad de que cada etapa termine ganada. Se usa en el pronóstico ponderado. */
export const STAGE_PROBABILITY: Record<DealStage, number> = {
  LEAD: 0.1,
  QUALIFIED: 0.3,
  PROPOSAL: 0.6,
  WON: 1,
  LOST: 0,
};

export function isClosed(stage: DealStage): boolean {
  return stage === "WON" || stage === "LOST";
}

type ValuedDeal = { stage: DealStage; valueCents: number };

/** Valor total de los negocios que siguen abiertos, en centavos. Los ganados y los perdidos no cuentan. */
export function pipelineValue(deals: readonly ValuedDeal[]): number {
  return deals.reduce((sum, deal) => (isClosed(deal.stage) ? sum : sum + deal.valueCents), 0);
}

/**
 * Lo que probablemente vale el embudo abierto: cada negocio abierto cuenta según la
 * probabilidad de cierre de su etapa. Redondeado a centavos enteros por negocio.
 */
export function weightedForecast(deals: readonly ValuedDeal[]): number {
  return deals.reduce(
    (sum, deal) => (isClosed(deal.stage) ? sum : sum + Math.round(deal.valueCents * STAGE_PROBABILITY[deal.stage])),
    0,
  );
}

/** Agrupa los negocios por etapa, con todas las etapas presentes (las columnas vacías también se muestran). */
export function groupByStage<T extends { stage: DealStage }>(deals: readonly T[]): Record<DealStage, T[]> {
  const groups: Record<DealStage, T[]> = { LEAD: [], QUALIFIED: [], PROPOSAL: [], WON: [], LOST: [] };
  for (const deal of deals) {
    groups[deal.stage].push(deal);
  }
  return groups;
}

/**
 * Devuelve la lista con un negocio ya en su nueva etapa, sin tocar la original. El tablero
 * la usa para mostrar el cambio al instante mientras el servidor lo guarda.
 */
export function withDealMoved<T extends { id: string; stage: DealStage }>(
  deals: readonly T[],
  dealId: string,
  to: DealStage,
): T[] {
  return deals.map((deal) => (deal.id === dealId ? { ...deal, stage: to } : deal));
}

export type StageMove ={ stage: DealStage; closedAt: Date | null };

/**
 * Calcula qué cambia cuando un negocio pasa a otra etapa. Cerrar un negocio marca
 * `closedAt`; reabrirlo borra la marca. Devuelve null cuando no cambia nada.
 */
export function planStageMove(
  deal: { stage: DealStage; closedAt: Date | null },
  to: DealStage,
  now: Date,
): StageMove | null {
  if (deal.stage === to) return null;
  return { stage: to, closedAt: isClosed(to) ? now : null };
}

/** Las etapas en las que un negocio sigue abierto, en el orden del embudo. */
export const OPEN_STAGES = STAGES.filter((stage) => !isClosed(stage));

type StageChangeRecord = { dealId: string; toStage: DealStage; createdAt: Date };

export type StageDuration = { averageMs: number; count: number };

/**
 * Cuánto tiempo pasan en promedio los negocios en cada etapa abierta. Solo cuentan las
 * estancias terminadas: desde que el negocio entró a la etapa hasta su siguiente cambio.
 * La etapa en la que un negocio sigue hoy no cuenta todavía, porque aún no se sabe cuánto
 * durará. Las etapas sin estancias terminadas devuelven null.
 */
export function averageTimeInStage(
  changes: readonly StageChangeRecord[],
): Record<DealStage, StageDuration | null> {
  const byDeal = new Map<string, StageChangeRecord[]>();
  for (const change of changes) {
    const list = byDeal.get(change.dealId) ?? [];
    list.push(change);
    byDeal.set(change.dealId, list);
  }

  const totals = new Map<DealStage, { totalMs: number; count: number }>();
  for (const list of byDeal.values()) {
    const ordered = [...list].sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
    for (const [i, current] of ordered.entries()) {
      const next = ordered[i + 1];
      if (!next) break;
      const stage = current.toStage;
      if (isClosed(stage)) continue;
      const total = totals.get(stage) ?? { totalMs: 0, count: 0 };
      total.totalMs += next.createdAt.getTime() - current.createdAt.getTime();
      total.count += 1;
      totals.set(stage, total);
    }
  }

  const result: Record<DealStage, StageDuration | null> = { LEAD: null, QUALIFIED: null, PROPOSAL: null, WON: null, LOST: null };
  for (const [stage, { totalMs, count }] of totals) {
    result[stage] = { averageMs: Math.round(totalMs / count), count };
  }
  return result;
}

/** Negocios ganados en el mes calendario (UTC) que contiene `now`. */
export function wonInMonth(
  deals: readonly (ValuedDeal & { closedAt: Date | null })[],
  now: Date,
): { count: number; valueCents: number } {
  const year = now.getUTCFullYear();
  const month = now.getUTCMonth();
  let count = 0;
  let valueCents = 0;
  for (const deal of deals) {
    if (
      deal.stage === "WON" &&
      deal.closedAt &&
      deal.closedAt.getUTCFullYear() === year &&
      deal.closedAt.getUTCMonth() === month
    ) {
      count += 1;
      valueCents += deal.valueCents;
    }
  }
  return { count, valueCents };
}
