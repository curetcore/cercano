import type { Metadata } from "next";
import { connection } from "next/server";
import { StatCard } from "@/components/dashboard/stat-card";
import { ReminderList } from "@/components/reminders/reminder-list";
import { ButtonLink } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { getDashboard } from "@/lib/data/dashboard";
import { formatCents, formatDuration } from "@/lib/format";
import { OPEN_STAGES, STAGE_LABELS } from "@/lib/pipeline";
import { requireWorkspace } from "@/lib/session";

export const metadata: Metadata = { title: "Panel" };

export default async function DashboardPage() {
  await connection();
  const { user, workspace } = await requireWorkspace();
  const now = new Date();
  const stats = await getDashboard(workspace.id, user.id, now);
  const month = now.toLocaleString("es-US", { month: "long", timeZone: "UTC" });

  return (
    <>
      <PageHeader
        title={`¡Hola, ${user.name?.split(" ")[0] ?? "de nuevo"}!`}
        description={`Así va ${workspace.name}.`}
        actions={<ButtonLink href="/deals/new">Nuevo deal</ButtonLink>}
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label={`Ganado en ${month}`}
          value={formatCents(stats.wonThisMonth.valueCents)}
          detail={`${stats.wonThisMonth.count} ${stats.wonThisMonth.count === 1 ? "negocio" : "negocios"}`}
          href="/deals"
        />
        <StatCard
          label="Embudo abierto"
          value={formatCents(stats.pipelineValueCents)}
          detail={`${stats.openDeals} ${stats.openDeals === 1 ? "negocio abierto" : "negocios abiertos"}`}
          href="/deals"
        />
        <StatCard
          label="Pronóstico ponderado"
          value={formatCents(stats.forecastCents)}
          detail="Negocios abiertos × probabilidad de cierre"
          href="/deals"
        />
        <StatCard
          label="Seguimientos pendientes"
          value={String(stats.followUpsDue)}
          detail="Hoy y atrasados"
          href="/reminders"
        />
      </div>
      <Card>
        <CardHeader title="Tiempo promedio en cada etapa" />
        <dl className="grid gap-4 px-4 py-4 sm:grid-cols-3">
          {OPEN_STAGES.map((stage) => {
            const duration = stats.timeInStage[stage];
            return (
              <div key={stage}>
                <dt className="text-sm text-zinc-500">{STAGE_LABELS[stage]}</dt>
                <dd className="mt-1 text-lg font-semibold text-zinc-900">
                  {duration ? formatDuration(duration.averageMs) : "Sin datos aún"}
                </dd>
                {duration && (
                  <dd className="text-xs text-zinc-500">
                    {duration.count} {duration.count === 1 ? "negocio pasó" : "negocios pasaron"} por aquí
                  </dd>
                )}
              </div>
            );
          })}
        </dl>
      </Card>
      <Card>
        <CardHeader title="Próximos seguimientos" action={<ButtonLink href="/reminders" variant="ghost">Ver todos</ButtonLink>} />
        {stats.upcoming.length === 0 ? (
          <p className="px-4 py-6 text-sm text-zinc-500">Nada programado. Agrega un seguimiento desde cualquier contacto o deal.</p>
        ) : (
          <ReminderList reminders={stats.upcoming} now={now} />
        )}
      </Card>
    </>
  );
}
