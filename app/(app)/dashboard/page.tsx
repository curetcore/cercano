import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/page-header";
import { requireWorkspace } from "@/lib/session";

export const metadata: Metadata = { title: "Panel" };

export default async function DashboardPage() {
  const { user } = await requireWorkspace();
  return <PageHeader title={`¡Hola, ${user.name ?? "de nuevo"}!`} />;
}
