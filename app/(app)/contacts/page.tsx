import type { Metadata } from "next";
import { PlusIcon } from "@heroicons/react/20/solid";
import { ContactTable } from "@/components/contacts/contact-table";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { SearchInput } from "@/components/ui/search-input";
import { listContacts } from "@/lib/data/contacts";
import { requireWorkspace } from "@/lib/session";

export const metadata: Metadata = { title: "Contactos" };

export default async function ContactsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { workspace } = await requireWorkspace();
  const { q } = await searchParams;
  const contacts = await listContacts(workspace.id, q);

  return (
    <>
      <PageHeader
        title="Contactos"
        description="Las personas con las que habla tu equipo."
        actions={
          <ButtonLink href="/contacts/new">
            <PlusIcon className="size-4" aria-hidden="true" />
            Nuevo contacto
          </ButtonLink>
        }
      />
      <SearchInput placeholder="Busca por nombre, correo o empresa" />
      {contacts.length > 0 ? (
        <ContactTable contacts={contacts} />
      ) : q ? (
        <EmptyState title="Sin resultados" description={`Nadie coincide con “${q}”. Prueba con una búsqueda más corta.`} />
      ) : (
        <EmptyState
          title="Todavía no hay contactos"
          description="Agrega a la primera persona con la que estás hablando. Luego puedes vincularla a una empresa y registrar notas."
          action={<ButtonLink href="/contacts/new">Nuevo contacto</ButtonLink>}
        />
      )}
    </>
  );
}
