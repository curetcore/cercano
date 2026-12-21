import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  contactCount: vi.fn(),
  dealCount: vi.fn(),
  create: vi.fn(),
  updateMany: vi.fn(),
  revalidatePath: vi.fn(),
}));

vi.mock("next/cache", () => ({ revalidatePath: mocks.revalidatePath }));
vi.mock("@/lib/session", () => ({
  requireWorkspace: vi.fn(async () => ({ user: { id: "u1" }, workspace: { id: "w1" }, role: "OWNER" })),
}));
vi.mock("@/lib/db", () => ({
  db: {
    contact: { count: mocks.contactCount },
    deal: { count: mocks.dealCount },
    reminder: { create: mocks.create, updateMany: mocks.updateMany },
  },
}));

const { completeReminder, createReminder } = await import("./reminders");

function form(values: Record<string, string>): FormData {
  const data = new FormData();
  for (const [key, value] of Object.entries(values)) data.set(key, value);
  return data;
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.useFakeTimers();
  // 2026-11-18 es miércoles.
  vi.setSystemTime(new Date("2026-11-18T20:45:00Z"));
});

afterEach(() => {
  vi.useRealTimers();
});

describe("createReminder", () => {
  it("devuelve los errores del formulario cuando falta el título", async () => {
    const state = await createReminder({}, form({ when: "tomorrow" }));
    expect(state.fieldErrors?.title).toBeDefined();
    expect(mocks.create).not.toHaveBeenCalled();
  });

  it("programa 'mañana' y lo asigna a quien lo crea en su espacio de trabajo", async () => {
    await expect(createReminder({}, form({ title: "Llamar a Ana", when: "tomorrow" }))).resolves.toEqual({
      ok: true,
    });
    expect(mocks.create).toHaveBeenCalledWith({
      data: {
        title: "Llamar a Ana",
        dueAt: new Date("2026-11-19T13:00:00.000Z"),
        contactId: undefined,
        dealId: undefined,
        workspaceId: "w1",
        assigneeId: "u1",
      },
    });
  });

  it("rechaza una fecha propia en el pasado", async () => {
    const state = await createReminder({}, form({ title: "Llamar", when: "custom", dueOn: "2026-11-17" }));
    expect(state).toEqual({ fieldErrors: { dueOn: ["Elige hoy o una fecha posterior"] } });
    expect(mocks.create).not.toHaveBeenCalled();
  });

  it("no enlaza un contacto de otro espacio de trabajo", async () => {
    mocks.contactCount.mockResolvedValue(0);
    const state = await createReminder({}, form({ title: "Llamar", contactId: "ajeno" }));
    expect(state).toEqual({ error: "Ese contacto ya no existe." });
    expect(mocks.contactCount).toHaveBeenCalledWith({ where: { id: "ajeno", workspaceId: "w1" } });
    expect(mocks.create).not.toHaveBeenCalled();
  });

  it("no enlaza un negocio de otro espacio de trabajo", async () => {
    mocks.dealCount.mockResolvedValue(0);
    const state = await createReminder({}, form({ title: "Llamar", dealId: "ajeno" }));
    expect(state).toEqual({ error: "Ese negocio ya no existe." });
    expect(mocks.create).not.toHaveBeenCalled();
  });

  it("refresca la página del contacto y del negocio enlazados", async () => {
    mocks.contactCount.mockResolvedValue(1);
    mocks.dealCount.mockResolvedValue(1);
    await createReminder({}, form({ title: "Llamar", contactId: "k1", dealId: "d1" }));
    expect(mocks.revalidatePath).toHaveBeenCalledWith("/contacts/k1");
    expect(mocks.revalidatePath).toHaveBeenCalledWith("/deals/d1");
  });
});

describe("completeReminder", () => {
  it("solo completa seguimientos abiertos propios del espacio de trabajo actual", async () => {
    await completeReminder("r1");
    expect(mocks.updateMany).toHaveBeenCalledWith({
      where: { id: "r1", workspaceId: "w1", assigneeId: "u1", completedAt: null },
      data: { completedAt: new Date("2026-11-18T20:45:00Z") },
    });
  });
});
