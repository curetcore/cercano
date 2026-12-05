import type { Metadata } from "next";
import { PlusIcon } from "@heroicons/react/20/solid";
import { PipelineBoard } from "@/components/deals/pipeline-board";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { listDeals } from "@/lib/data/deals";
import { formatCents } from "@/lib/format";
import { pipelineValue } from "@/lib/pipeline";
import { requireWorkspace } from "@/lib/session";

export const metadata: Metadata = { title: "Negocios" };

export default async function DealsPage() {
  const { workspace } = await requireWorkspace();
  const deals = await listDeals(workspace.id);

  return (
    <>
      <PageHeader
        title="Negocios"
        description={`${formatCents(pipelineValue(deals))} abiertos en el embudo`}
        actions={
          <ButtonLink href="/deals/new">
            <PlusIcon className="size-4" aria-hidden="true" />
            Nuevo negocio
          </ButtonLink>
        }
      />
      {deals.length === 0 ? (
        <EmptyState
          title="Tu embudo está vacío"
          description="Crea un negocio por cada oportunidad en la que estás trabajando y muévelo por las etapas a medida que avanza."
          action={<ButtonLink href="/deals/new">Nuevo deal</ButtonLink>}
        />
      ) : (
        <PipelineBoard deals={deals} />
      )}
    </>
  );
}
