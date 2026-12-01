import { timingSafeEqual } from "node:crypto";
import FollowUpReminderEmail from "@/emails/follow-up-reminder";
import { db } from "@/lib/db";
import { appUrl, sendEmail } from "@/lib/email";
import { env } from "@/lib/env";
import { contactName } from "@/lib/format";
import { groupByAssignee } from "@/lib/reminders";

// La llama un programador externo cada 15 minutos:
//   GET /api/cron/reminders  con  Authorization: Bearer $CRON_SECRET
export const dynamic = "force-dynamic";

const BATCH_SIZE = 200;

function isAuthorized(request: Request): boolean {
  const header = request.headers.get("authorization") ?? "";
  const expected = `Bearer ${env.CRON_SECRET}`;
  const a = Buffer.from(header);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function GET(request: Request) {
  if (!isAuthorized(request)) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }

  const now = new Date();
  const due = await db.reminder.findMany({
    where: { sentAt: null, completedAt: null, dueAt: { lte: now } },
    include: {
      assignee: { select: { email: true, name: true } },
      contact: { select: { id: true, firstName: true, lastName: true } },
      deal: { select: { id: true, title: true } },
    },
    orderBy: { dueAt: "asc" },
    take: BATCH_SIZE,
  });

  let sent = 0;
  let failed = 0;

  for (const reminders of groupByAssignee(due).values()) {
    const assignee = reminders[0]?.assignee;
    if (!assignee) continue;

    const items = reminders.map((reminder) => ({
      title: reminder.title,
      context: reminder.deal?.title ?? (reminder.contact ? contactName(reminder.contact) : null),
      url: appUrl(
        reminder.deal
          ? `/deals/${reminder.deal.id}`
          : reminder.contact
            ? `/contacts/${reminder.contact.id}`
            : "/reminders",
      ),
    }));

    try {
      await sendEmail({
        to: assignee.email,
        subject: items.length === 1 ? `Seguimiento: ${items[0]?.title}` : `${items.length} seguimientos para hoy`,
        react: FollowUpReminderEmail({ name: assignee.name, items, remindersUrl: appUrl("/reminders") }),
      });
      // `sentAt: null` en el filtro evita que una corrida solapada los marque dos veces.
      await db.reminder.updateMany({
        where: { id: { in: reminders.map((reminder) => reminder.id) }, sentAt: null },
        data: { sentAt: now },
      });
      sent += reminders.length;
    } catch (error) {
      // Se quedan sin enviar; la próxima corrida los reintenta.
      failed += reminders.length;
      console.error("[cron/reminders] no se pudo enviar el correo a", assignee.email, error);
    }
  }

  return Response.json({ sent, failed, more: due.length === BATCH_SIZE });
}
