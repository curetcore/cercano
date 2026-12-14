"use client";

import Link from "next/link";
import { useOptimistic, useState, useTransition, type DragEvent } from "react";
import type { DealStage } from "@/lib/generated/prisma/enums";
import { moveDealStage } from "@/lib/actions/deals";
import { contactName, formatCents, formatDate } from "@/lib/format";
import { STAGE_LABELS, STAGE_PROBABILITY, STAGES, groupByStage, isClosed, withDealMoved } from "@/lib/pipeline";

const DEAL_MIME = "application/x-cercano-deal";

type BoardDeal = {
  id: string;
  title: string;
  stage: DealStage;
  valueCents: number;
  expectedCloseDate: Date | null;
  company: { name: string } | null;
  contact: { firstName: string; lastName: string | null } | null;
};

/**
 * Tablero del embudo. Arrastrar una tarjeta a otra columna mueve el negocio a esa etapa:
 * la tarjeta cambia de columna al instante y el cambio se guarda en segundo plano. Al
 * terminar, el tablero vuelve a lo que diga el servidor (si no se guardó, la tarjeta regresa).
 */
export function PipelineBoard({ deals }: { deals: BoardDeal[] }) {
  const [optimisticDeals, showMove] = useOptimistic(
    deals,
    (current: BoardDeal[], move: { dealId: string; stage: DealStage }) =>
      withDealMoved(current, move.dealId, move.stage),
  );
  const columns = groupByStage(optimisticDeals);
  const [dropTarget, setDropTarget] = useState<DealStage | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleDrop(event: DragEvent<HTMLElement>, stage: DealStage) {
    event.preventDefault();
    setDropTarget(null);
    const dealId = event.dataTransfer.getData(DEAL_MIME);
    const deal = optimisticDeals.find((candidate) => candidate.id === dealId);
    if (!deal || deal.stage === stage) return;

    const formData = new FormData();
    formData.set("stage", stage);
    startTransition(async () => {
      showMove({ dealId: deal.id, stage });
      await moveDealStage(deal.id, formData);
    });
  }

  return (
    <div
      aria-busy={isPending}
      className="grid auto-cols-[minmax(16rem,1fr)] grid-flow-col gap-4 overflow-x-auto pb-2"
    >
      {STAGES.map((stage) => {
        const stageDeals = columns[stage];
        const total = stageDeals.reduce((sum, deal) => sum + deal.valueCents, 0);
        return (
          <section
            key={stage}
            aria-labelledby={`stage-${stage}`}
            onDragOver={(event) => {
              if (!event.dataTransfer.types.includes(DEAL_MIME)) return;
              event.preventDefault();
              event.dataTransfer.dropEffect = "move";
              if (dropTarget !== stage) setDropTarget(stage);
            }}
            onDragLeave={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDropTarget(null);
            }}
            onDrop={(event) => handleDrop(event, stage)}
            className={`flex flex-col gap-3 rounded-lg p-3 ${
              dropTarget === stage ? "bg-zinc-200 ring-2 ring-zinc-400" : "bg-zinc-100"
            }`}
          >
            <header className="flex items-baseline justify-between gap-2 px-1">
              <h2 id={`stage-${stage}`} className="text-sm font-semibold text-zinc-900">
                {STAGE_LABELS[stage]} <span className="font-normal text-zinc-500">{stageDeals.length}</span>
                {isClosed(stage) ? null : (
                  <span className="ml-1.5 text-xs font-normal text-zinc-400">
                    {Math.round(STAGE_PROBABILITY[stage] * 100)}%
                  </span>
                )}
              </h2>
              <span className="text-xs text-zinc-600">{formatCents(total)}</span>
            </header>
            <ul className="flex flex-col gap-2">
              {stageDeals.map((deal) => (
                <li key={deal.id}>
                  <Link
                    href={`/deals/${deal.id}`}
                    draggable
                    onDragStart={(event) => {
                      event.dataTransfer.setData(DEAL_MIME, deal.id);
                      event.dataTransfer.effectAllowed = "move";
                    }}
                    onDragEnd={() => setDropTarget(null)}
                    className="flex flex-col gap-1 rounded-md bg-white p-3 shadow-xs ring-1 ring-zinc-200 hover:ring-zinc-300"
                  >
                    <span className="text-sm font-medium text-zinc-900">{deal.title}</span>
                    <span className="text-xs text-zinc-500">
                      {deal.company?.name ?? (deal.contact ? contactName(deal.contact) : "Sin empresa")}
                    </span>
                    <span className="flex justify-between text-xs">
                      <span className="font-medium text-zinc-800">{formatCents(deal.valueCents)}</span>
                      {deal.expectedCloseDate ? (
                        <span className="text-zinc-500">{formatDate(deal.expectedCloseDate)}</span>
                      ) : null}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
