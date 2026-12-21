import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  contactFindFirst: vi.fn(),
  companyFindFirst: vi.fn(),
  dealCreate: vi.fn(),
  dealFindFirst: vi.fn(),
  dealUpdate: vi.fn(),
  dealUpdateMany: vi.fn(),
  dealDeleteMany: vi.fn(),
  stageChangeCreate: vi.fn(),
  transaction: vi.fn(),
  revalidatePath: vi.fn(),
  redirect: vi.fn((url: string) => {
    throw new Error(`REDIRECT:${url}`);
  }),
}));

vi.mock("next/cache", () => ({ revalidatePath: mocks.revalidatePath }));
vi.mock("next/navigation", () => ({ redirect: mocks.redirect }));
vi.mock("@/lib/session", () => ({
  requireWorkspace: vi.fn(async () => ({ user: { id: "u1" }, workspace: { id: "w1" }, role: "OWNER" })),
}));
vi.mock("@/lib/db", () => ({
  db: {
    contact: { findFirst: mocks.contactFindFirst },
    company: { findFirst: mocks.companyFindFirst },
    deal: {
      create: mocks.dealCreate,
      findFirst: mocks.dealFindFirst,
      update: mocks.dealUpdate,
      updateMany: mocks.dealUpdateMany,
      deleteMany: mocks.dealDeleteMany,
    },
    dealStageChange: { create: mocks.stageChangeCreate },
    $transaction: mocks.transaction,
  },
}));

const { createDeal, deleteDeal, moveDealStage, updateDeal } = await import("./deals");

function form(values: Record<string, string>): FormData {
  const data = new FormData();
  for (const [key, value] of Object.entries(values)) data.set(key, value);
  return data;
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("createDeal", () => {
  it("devuelve los errores del formulario cuando falta el título", async () => {
    const state = await createDeal({}, form({ value: "100" }));
    expect(state.fieldErrors?.title).toBeDefined();
    expect(mocks.dealCreate).not.toHaveBeenCalled();
  });

  it("rechaza un contacto o una empresa de otro espacio de trabajo", async () => {
    mocks.contactFindFirst.mockResolvedValue(null);
    mocks.companyFindFirst.mockResolvedValue(null);
    const state = await createDeal({}, form({ title: "Licencias", value: "100", contactId: "k9", companyId: "c9" }));
    expect(state.fieldErrors?.contactId).toEqual(["Elige un contacto de este espacio de trabajo"]);
    expect(state.fieldErrors?.companyId).toEqual(["Elige una empresa de este espacio de trabajo"]);
    expect(mocks.contactFindFirst).toHaveBeenCalledWith({ where: { id: "k9", workspaceId: "w1" }, select: { id: true } });
    expect(mocks.dealCreate).not.toHaveBeenCalled();
  });

  it("guarda el monto en centavos y registra la etapa inicial", async () => {
    mocks.dealCreate.mockResolvedValue({ id: "d1" });
    await expect(createDeal({}, form({ title: "Licencias", value: "1234.56" }))).rejects.toThrow(
      "REDIRECT:/deals/d1",
    );
    const { data } = mocks.dealCreate.mock.lastCall?.[0];
    expect(data).toMatchObject({
      title: "Licencias",
      stage: "LEAD",
      valueCents: 123456,
      closedAt: null,
      workspaceId: "w1",
      ownerId: "u1",
      stageChanges: { create: { toStage: "LEAD", changedById: "u1" } },
    });
    expect(data).not.toHaveProperty("value");
  });

  it("marca la fecha de cierre cuando nace ganado", async () => {
    mocks.dealCreate.mockResolvedValue({ id: "d1" });
    await expect(createDeal({}, form({ title: "Licencias", value: "10", stage: "WON" }))).rejects.toThrow();
    expect(mocks.dealCreate.mock.lastCall?.[0].data.closedAt).toBeInstanceOf(Date);
  });
});

describe("updateDeal", () => {
  it("solo actualiza negocios del espacio de trabajo actual, sin tocar la etapa", async () => {
    mocks.dealUpdateMany.mockResolvedValue({ count: 1 });
    await expect(updateDeal("d1", {}, form({ title: "Licencias", value: "50", stage: "WON" }))).rejects.toThrow(
      "REDIRECT:/deals/d1",
    );
    expect(mocks.dealUpdateMany).toHaveBeenCalledWith({
      where: { id: "d1", workspaceId: "w1" },
      data: {
        title: "Licencias",
        valueCents: 5000,
        expectedCloseDate: null,
        contactId: null,
        companyId: null,
      },
    });
  });

  it("avisa cuando el negocio ya no existe en este espacio de trabajo", async () => {
    mocks.dealUpdateMany.mockResolvedValue({ count: 0 });
    await expect(updateDeal("otro", {}, form({ title: "Licencias", value: "50" }))).resolves.toEqual({
      error: "Este negocio ya no existe.",
    });
  });
});

describe("moveDealStage", () => {
  it("no hace nada con un negocio de otro espacio de trabajo", async () => {
    mocks.dealFindFirst.mockResolvedValue(null);
    await moveDealStage("ajeno", form({ stage: "WON" }));
    expect(mocks.dealFindFirst).toHaveBeenCalledWith({
      where: { id: "ajeno", workspaceId: "w1" },
      select: { stage: true, closedAt: true },
    });
    expect(mocks.transaction).not.toHaveBeenCalled();
  });

  it("no hace nada cuando la etapa no cambia", async () => {
    mocks.dealFindFirst.mockResolvedValue({ stage: "LEAD", closedAt: null });
    await moveDealStage("d1", form({ stage: "LEAD" }));
    expect(mocks.transaction).not.toHaveBeenCalled();
  });

  it("mueve el negocio y registra el cambio en la misma transacción", async () => {
    mocks.dealFindFirst.mockResolvedValue({ stage: "PROPOSAL", closedAt: null });
    await moveDealStage("d1", form({ stage: "WON" }));
    expect(mocks.transaction).toHaveBeenCalledTimes(1);
    expect(mocks.dealUpdate).toHaveBeenCalledWith({
      where: { id: "d1" },
      data: { stage: "WON", closedAt: expect.any(Date) },
    });
    expect(mocks.stageChangeCreate).toHaveBeenCalledWith({
      data: { dealId: "d1", fromStage: "PROPOSAL", toStage: "WON", changedById: "u1" },
    });
    expect(mocks.revalidatePath).toHaveBeenCalledWith("/dashboard");
  });

  it("rechaza una etapa que no existe", async () => {
    await expect(moveDealStage("d1", form({ stage: "ARCHIVED" }))).rejects.toThrow();
    expect(mocks.dealFindFirst).not.toHaveBeenCalled();
  });
});

describe("deleteDeal", () => {
  it("borra solo dentro del espacio de trabajo actual", async () => {
    await expect(deleteDeal("d1")).rejects.toThrow("REDIRECT:/deals");
    expect(mocks.dealDeleteMany).toHaveBeenCalledWith({ where: { id: "d1", workspaceId: "w1" } });
  });
});
