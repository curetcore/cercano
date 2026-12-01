/**
 * Programación de seguimientos. El cron envía los recordatorios por correo a una hora fija,
 * así que cada fecha de vencimiento se ajusta a esa hora y se saca de los fines de semana.
 */

/** Las 13:00 UTC son de mañana en toda América y de tarde en Europa. */
export const SEND_HOUR_UTC = 13;

const DAY_MS = 24 * 60 * 60 * 1000;

export const FOLLOW_UP_PRESETS = [
  { value: "tomorrow", label: "Mañana" },
  { value: "in-3-days", label: "En 3 días" },
  { value: "next-week", label: "La próxima semana" },
] as const;

export type FollowUpPreset = (typeof FOLLOW_UP_PRESETS)[number]["value"];

function startOfUtcDay(date: Date): Date {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}

function addDays(date: Date, days: number): Date {
  return new Date(date.getTime() + days * DAY_MS);
}

/** Pasa el sábado y el domingo al lunes siguiente. Los días de semana se quedan igual. */
export function skipWeekend(date: Date): Date {
  const day = date.getUTCDay();
  if (day === 6) return addDays(date, 2);
  if (day === 0) return addDays(date, 1);
  return date;
}

/** La hora de envío en un día calendario dado (UTC). */
export function atSendHour(day: Date): Date {
  const start = startOfUtcDay(day);
  return new Date(start.getTime() + SEND_HOUR_UTC * 60 * 60 * 1000);
}

/** Cuándo debe salir un seguimiento elegido de una opción rápida. */
export function scheduleFollowUp(preset: FollowUpPreset, from: Date): Date {
  const today = startOfUtcDay(from);
  let target: Date;
  switch (preset) {
    case "tomorrow":
      target = addDays(today, 1);
      break;
    case "in-3-days":
      target = addDays(today, 3);
      break;
    case "next-week": {
      // El lunes siguiente a este, aunque hoy sea lunes.
      const daysUntilMonday = ((8 - today.getUTCDay()) % 7) || 7;
      target = addDays(today, daysUntilMonday);
      break;
    }
  }
  return atSendHour(skipWeekend(target));
}

export type ReminderStatus = "done" | "overdue" | "due-today" | "upcoming";

export function reminderStatus(
  reminder: { dueAt: Date; completedAt: Date | null },
  now: Date,
): ReminderStatus {
  if (reminder.completedAt) return "done";
  const today = startOfUtcDay(now);
  if (reminder.dueAt < today) return "overdue";
  if (reminder.dueAt < addDays(today, 1)) return "due-today";
  return "upcoming";
}

/** Si el cron debe enviar este recordatorio ahora. Cada uno se envía una vez como máximo. */
export function shouldSend(
  reminder: { dueAt: Date; sentAt: Date | null; completedAt: Date | null },
  now: Date,
): boolean {
  return reminder.sentAt === null && reminder.completedAt === null && reminder.dueAt <= now;
}

/** Agrupa los recordatorios por la persona asignada, para que cada persona reciba un solo correo. */
export function groupByAssignee<T extends { assigneeId: string }>(reminders: readonly T[]): Map<string, T[]> {
  const groups = new Map<string, T[]>();
  for (const reminder of reminders) {
    const group = groups.get(reminder.assigneeId);
    if (group) group.push(reminder);
    else groups.set(reminder.assigneeId, [reminder]);
  }
  return groups;
}
