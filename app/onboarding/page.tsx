import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { WorkspaceForm } from "@/components/layout/workspace-form";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Crea tu espacio de trabajo" };

export default async function OnboardingPage() {
  const user = await requireUser();
  const existing = await db.membership.count({ where: { userId: user.id } });
  if (existing > 0) {
    redirect("/dashboard");
  }

  return (
    <main className="flex min-h-dvh items-center justify-center px-6">
      <div className="flex w-full max-w-md flex-col gap-6 rounded-xl bg-white p-8 shadow-sm ring-1 ring-zinc-200">
        <div className="flex flex-col gap-1">
          <h1 className="text-xl font-semibold tracking-tight">Crea tu espacio de trabajo</h1>
          <p className="text-sm text-zinc-600">
            Un espacio de trabajo guarda los contactos, las empresas y los negocios de tu equipo.
          </p>
        </div>
        <WorkspaceForm />
      </div>
    </main>
  );
}
