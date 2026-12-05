import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DealForm } from "@/components/deals/deal-form";
import { PageHeader } from "@/components/ui/page-header";
import { updateDeal } from "@/lib/actions/deals";
import { companyOptions } from "@/lib/data/companies";
import { contactOptions } from "@/lib/data/contacts";
import { getDeal } from "@/lib/data/deals";
import { requireWorkspace } from "@/lib/session";

export const metadata: Metadata = { title: "Editar negocio" };

export default async function EditDealPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { workspace } = await requireWorkspace();
  const [deal, contacts, companies] = await Promise.all([
    getDeal(workspace.id, id),
    contactOptions(workspace.id),
    companyOptions(workspace.id),
  ]);
  if (!deal) notFound();

  return (
    <>
      <PageHeader title="Editar negocio" />
      <DealForm
        action={updateDeal.bind(null, deal.id)}
        cancelHref={`/deals/${deal.id}`}
        contacts={contacts}
        companies={companies}
        defaults={deal}
      />
    </>
  );
}
