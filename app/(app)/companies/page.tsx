import type { Metadata } from "next";
import Link from "next/link";
import { PlusIcon } from "@heroicons/react/20/solid";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { SearchInput } from "@/components/ui/search-input";
import { listCompanies } from "@/lib/data/companies";
import { requireWorkspace } from "@/lib/session";

export const metadata: Metadata = { title: "Empresas" };

export default async function CompaniesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { workspace } = await requireWorkspace();
  const { q } = await searchParams;
  const companies = await listCompanies(workspace.id, q);

  return (
    <>
      <PageHeader
        title="Empresas"
        description="Las empresas donde trabajan tus contactos."
        actions={
          <ButtonLink href="/companies/new">
            <PlusIcon className="size-4" aria-hidden="true" />
            Nueva empresa
          </ButtonLink>
        }
      />
      <SearchInput placeholder="Buscar empresas" />
      {companies.length === 0 ? (
        q ? (
          <EmptyState title="Sin resultados" description={`Ninguna empresa coincide con “${q}”.`} />
        ) : (
          <EmptyState
            title="Todavía no hay empresas"
            description="Agrega una empresa para agrupar a las personas que trabajan ahí y los negocios que tienes con ellas."
            action={<ButtonLink href="/companies/new">Nueva empresa</ButtonLink>}
          />
        )
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {companies.map((company) => (
            <li key={company.id}>
              <Link
                href={`/companies/${company.id}`}
                className="flex flex-col gap-1 rounded-lg bg-white p-4 ring-1 ring-zinc-200 hover:ring-zinc-300"
              >
                <span className="font-medium text-zinc-900">{company.name}</span>
                <span className="text-sm text-zinc-500">{company.domain ?? company.industry ?? "—"}</span>
                <span className="text-xs text-zinc-500">
                  {company._count.contacts} contactos · {company._count.deals} negocios
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
