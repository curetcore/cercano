import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ActivityFeed } from "@/components/activities/activity-feed";
import { ActivityForm } from "@/components/activities/activity-form";
import { ReminderForm } from "@/components/reminders/reminder-form";
import { StageHistory } from "@/components/deals/stage-history";
import { StageSelect } from "@/components/deals/stage-select";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { addActivity } from "@/lib/actions/activities";
import { deleteDeal, moveDealStage } from "@/lib/actions/deals";
import { listActivities } from "@/lib/data/activities";
import { getDeal, getStageHistory } from "@/lib/data/deals";
import { contactName, formatCents, formatDate } from "@/lib/format";
import { requireWorkspace } from "@/lib/session";

export const metadata: Metadata = { title: "Negocio" };

export default async function DealPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { user, workspace } = await requireWorkspace();
  const [deal, activities, history] = await Promise.all([
    getDeal(workspace.id, id),
    listActivities(workspace.id, { dealId: id }),
    getStageHistory(workspace.id, id),
  ]);
  if (!deal) notFound();

  return (
    <>
      <PageHeader
        title={deal.title}
        description={formatCents(deal.valueCents)}
        actions={
          <>
            <StageSelect stage={deal.stage} action={moveDealStage.bind(null, deal.id)} />
            <ButtonLink href={`/deals/${deal.id}/edit`} variant="secondary">
              Editar
            </ButtonLink>
            <form action={deleteDeal.bind(null, deal.id)}>
              <Button type="submit" variant="ghost">
                Borrar
              </Button>
            </form>
          </>
        }
      />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader title="Detalles" />
            <dl className="divide-y divide-zinc-100 px-4 text-sm">
              <div className="flex justify-between gap-4 py-2.5">
                <dt className="text-zinc-500">Contacto</dt>
                <dd>
                  {deal.contact ? (
                    <Link href={`/contacts/${deal.contact.id}`} className="text-brand-600 hover:underline">
                      {contactName(deal.contact)}
                    </Link>
                  ) : (
                    "—"
                  )}
                </dd>
              </div>
              <div className="flex justify-between gap-4 py-2.5">
                <dt className="text-zinc-500">Empresa</dt>
                <dd>
                  {deal.company ? (
                    <Link href={`/companies/${deal.company.id}`} className="text-brand-600 hover:underline">
                      {deal.company.name}
                    </Link>
                  ) : (
                    "—"
                  )}
                </dd>
              </div>
              <div className="flex justify-between gap-4 py-2.5">
                <dt className="text-zinc-500">Cierre previsto</dt>
                <dd>{deal.expectedCloseDate ? formatDate(deal.expectedCloseDate) : "—"}</dd>
              </div>
              <div className="flex justify-between gap-4 py-2.5">
                <dt className="text-zinc-500">Cerrado</dt>
                <dd>{deal.closedAt ? formatDate(deal.closedAt) : "—"}</dd>
              </div>
              <div className="flex justify-between gap-4 py-2.5">
                <dt className="text-zinc-500">Dueño</dt>
                <dd>{deal.owner?.name ?? deal.owner?.email ?? "—"}</dd>
              </div>
            </dl>
          </Card>
          <Card>
            <CardHeader title="Historial de etapas" />
            <StageHistory changes={history} />
          </Card>
        </div>
        <Card className="lg:col-span-2">
          <CardHeader title="Actividad" />
          <ReminderForm dealId={deal.id} />
          <ActivityForm action={addActivity.bind(null, { dealId: deal.id })} />
          <ActivityFeed activities={activities} currentUserId={user.id} />
        </Card>
      </div>
    </>
  );
}
