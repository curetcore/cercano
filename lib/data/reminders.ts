import "server-only";
import { db } from "@/lib/db";

const reminderInclude = {
  contact: { select: { id: true, firstName: true, lastName: true } },
  deal: { select: { id: true, title: true } },
} as const;

/** Seguimientos abiertos de una persona, los más cercanos primero. */
export async function listOpenReminders(workspaceId: string, assigneeId: string) {
  return db.reminder.findMany({
    where: { workspaceId, assigneeId, completedAt: null },
    include: reminderInclude,
    orderBy: { dueAt: "asc" },
  });
}

export async function listRecentlyCompleted(workspaceId: string, assigneeId: string) {
  return db.reminder.findMany({
    where: { workspaceId, assigneeId, completedAt: { not: null } },
    include: reminderInclude,
    orderBy: { completedAt: "desc" },
    take: 10,
  });
}
