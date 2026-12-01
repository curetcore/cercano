import { describe, expect, it } from "vitest";
import { atSendHour, groupByAssignee, reminderStatus, scheduleFollowUp, shouldSend, skipWeekend } from "./reminders";

// 2026-11-18 es miércoles.
const wednesday = new Date("2026-11-18T20:45:00Z");
const friday = new Date("2026-11-20T09:00:00Z");

describe("scheduleFollowUp", () => {
  it("programa mañana a la hora de envío", () => {
    expect(scheduleFollowUp("tomorrow", wednesday).toISOString()).toBe("2026-11-19T13:00:00.000Z");
  });

  it("pasa 'mañana' de un viernes al lunes", () => {
    expect(scheduleFollowUp("tomorrow", friday).toISOString()).toBe("2026-11-23T13:00:00.000Z");
  });

  it("saca 'en 3 días' del fin de semana", () => {
    // Miércoles + 3 = sábado → lunes.
    expect(scheduleFollowUp("in-3-days", wednesday).toISOString()).toBe("2026-11-23T13:00:00.000Z");
  });

  it("programa la próxima semana para el lunes siguiente", () => {
    expect(scheduleFollowUp("next-week", wednesday).toISOString()).toBe("2026-11-23T13:00:00.000Z");
  });

  it("salta una semana completa cuando hoy ya es lunes", () => {
    const monday = new Date("2026-11-23T08:00:00Z");
    expect(scheduleFollowUp("next-week", monday).toISOString()).toBe("2026-11-30T13:00:00.000Z");
  });

  it("funciona al cambiar de mes", () => {
    const lastDay = new Date("2026-12-31T10:00:00Z"); // jueves
    expect(scheduleFollowUp("tomorrow", lastDay).toISOString()).toBe("2027-01-01T13:00:00.000Z");
  });
});

describe("skipWeekend y atSendHour", () => {
  it("deja igual los días de semana", () => {
    expect(skipWeekend(wednesday)).toEqual(wednesday);
  });

  it("ajusta cualquier hora del día a la hora de envío", () => {
    expect(atSendHour(new Date("2026-11-19T23:59:59Z")).toISOString()).toBe("2026-11-19T13:00:00.000Z");
  });
});

describe("reminderStatus", () => {
  const now = new Date("2026-11-18T15:00:00Z");

  it("está hecho una vez completado, aunque estuviera atrasado", () => {
    expect(reminderStatus({ dueAt: new Date("2026-11-01T13:00:00Z"), completedAt: now }, now)).toBe("done");
  });

  it("está atrasado antes de hoy", () => {
    expect(reminderStatus({ dueAt: new Date("2026-11-17T13:00:00Z"), completedAt: null }, now)).toBe("overdue");
  });

  it("vence hoy para cualquier hora de hoy, pasada o futura", () => {
    expect(reminderStatus({ dueAt: new Date("2026-11-18T13:00:00Z"), completedAt: null }, now)).toBe("due-today");
    expect(reminderStatus({ dueAt: new Date("2026-11-18T22:00:00Z"), completedAt: null }, now)).toBe("due-today");
  });

  it("es próximo de mañana en adelante", () => {
    expect(reminderStatus({ dueAt: new Date("2026-11-19T00:00:00Z"), completedAt: null }, now)).toBe("upcoming");
  });
});

describe("shouldSend", () => {
  const now = new Date("2026-11-18T13:05:00Z");
  const due = new Date("2026-11-18T13:00:00Z");

  it("envía un recordatorio vencido que no ha salido", () => {
    expect(shouldSend({ dueAt: due, sentAt: null, completedAt: null }, now)).toBe(true);
  });

  it("nunca envía dos veces", () => {
    expect(shouldSend({ dueAt: due, sentAt: now, completedAt: null }, now)).toBe(false);
  });

  it("no envía recordatorios completados", () => {
    expect(shouldSend({ dueAt: due, sentAt: null, completedAt: now }, now)).toBe(false);
  });

  it("espera hasta la hora de vencimiento", () => {
    expect(shouldSend({ dueAt: new Date("2026-11-18T14:00:00Z"), sentAt: null, completedAt: null }, now)).toBe(false);
  });
});

describe("groupByAssignee", () => {
  it("le da a cada persona su propia lista, en orden", () => {
    const groups = groupByAssignee([
      { id: "1", assigneeId: "ana" },
      { id: "2", assigneeId: "ben" },
      { id: "3", assigneeId: "ana" },
    ]);
    expect([...groups.keys()]).toEqual(["ana", "ben"]);
    expect(groups.get("ana")?.map((r) => r.id)).toEqual(["1", "3"]);
  });
});
