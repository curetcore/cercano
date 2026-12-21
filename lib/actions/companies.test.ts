import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  create: vi.fn(),
  updateMany: vi.fn(),
  deleteMany: vi.fn(),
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
  db: { company: { create: mocks.create, updateMany: mocks.updateMany, deleteMany: mocks.deleteMany } },
}));

const { createCompany, deleteCompany, updateCompany } = await import("./companies");

function form(values: Record<string, string>): FormData {
  const data = new FormData();
  for (const [key, value] of Object.entries(values)) data.set(key, value);
  return data;
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("createCompany", () => {
  it("devuelve los errores del formulario y no escribe cuando falta el nombre", async () => {
    const state = await createCompany({}, form({ name: "  " }));
    expect(state.fieldErrors?.name).toBeDefined();
    expect(mocks.create).not.toHaveBeenCalled();
  });

  it("crea la empresa en el espacio de trabajo actual con el dominio limpio", async () => {
    mocks.create.mockResolvedValue({ id: "c1" });
    await expect(
      createCompany({}, form({ name: "Acme", domain: "https://Acme.com/precios" })),
    ).rejects.toThrow("REDIRECT:/companies/c1");
    expect(mocks.create).toHaveBeenCalledWith({
      data: { name: "Acme", domain: "acme.com", workspaceId: "w1" },
    });
    expect(mocks.revalidatePath).toHaveBeenCalledWith("/companies");
  });
});

describe("updateCompany", () => {
  it("solo actualiza empresas del espacio de trabajo actual y vacía lo que se borró", async () => {
    mocks.updateMany.mockResolvedValue({ count: 1 });
    await expect(updateCompany("c1", {}, form({ name: "Acme" }))).rejects.toThrow("REDIRECT:/companies/c1");
    expect(mocks.updateMany).toHaveBeenCalledWith({
      where: { id: "c1", workspaceId: "w1" },
      data: { name: "Acme", domain: null, industry: null },
    });
  });

  it("avisa cuando la empresa ya no existe en este espacio de trabajo", async () => {
    mocks.updateMany.mockResolvedValue({ count: 0 });
    await expect(updateCompany("otra", {}, form({ name: "Acme" }))).resolves.toEqual({
      error: "Esta empresa ya no existe.",
    });
    expect(mocks.redirect).not.toHaveBeenCalled();
  });
});

describe("deleteCompany", () => {
  it("borra solo dentro del espacio de trabajo actual", async () => {
    await expect(deleteCompany("c1")).rejects.toThrow("REDIRECT:/companies");
    expect(mocks.deleteMany).toHaveBeenCalledWith({ where: { id: "c1", workspaceId: "w1" } });
  });
});
