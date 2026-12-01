import type { Metadata } from "next";
import { connection } from "next/server";
import { ReminderForm } from "@/components/reminders/reminder-form";
import { ReminderList } from "@/components/reminders/reminder-list";
import { Card, CardHeader } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { listOpenReminders, listRecentlyCompleted } from "@/lib/data/reminders";
import { requireWorkspace } from "@/lib/session";

export const metadata: Metadata = { title: "Recordatorios" };

export default async function RemindersPage() {
  await connection();
  const { user, workspace } = await requireWorkspace();
  const [open, done] = await Promise.all([
    listOpenReminders(workspace.id, user.id),
    listRecentlyCompleted(workspace.id, user.id),
  ]);
  const now = new Date();

  return (
    <>
      <PageHeader
        title="Recordatorios"
        description="Te escribimos la mañana en que vence cada uno."
      />
      <Card>
        <ReminderForm />
        {open.length === 0 ? (
          <div className="px-4 pb-4">
            <EmptyState title="Estás al día" description="No hay nada pendiente. Agrega uno arriba o desde un contacto." />
          </div>
        ) : (
          <ReminderList reminders={open} now={now} />
        )}
      </Card>
      {done.length > 0 ? (
        <Card>
          <CardHeader title="Hechos hace poco" />
          <ReminderList reminders={done} now={now} />
        </Card>
      ) : null}
    </>
  );
}
