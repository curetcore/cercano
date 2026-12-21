import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  auth: vi.fn(),
  findFirst: vi.fn(),
  redirect: vi.fn((url: string) => {
    throw new Error(`REDIRECT:${url}`);
  }),
}));

vi.mock("server-only", () => ({}));
vi.mock("react", async (importOriginal) => ({
  ...(await importOriginal<typeof import("react")>()),
  // Sin caché entre pruebas: cada llamada vuelve a leer la sesión.
  cache: <T>(fn: T) => fn,
}));
vi.mock("next/navigation", () => ({ redirect: mocks.redirect }));
vi.mock("@/auth", () => ({ auth: mocks.auth }));
vi.mock("@/lib/db", () => ({ db: { membership: { findFirst: mocks.findFirst } } }));

const { requireUser, requireWorkspace } = await import("./session");

beforeEach(() => {
  vi.clearAllMocks();
});

describe("requireUser", () => {
  it("manda a iniciar sesión cuando no hay sesión", async () => {
    mocks.auth.mockResolvedValue(null);
    await expect(requireUser()).rejects.toThrow("REDIRECT:/sign-in");
  });

  it("manda a iniciar sesión cuando a la sesión le falta el id o el correo", async () => {
    mocks.auth.mockResolvedValue({ user: { id: "u1" } });
    await expect(requireUser()).rejects.toThrow("REDIRECT:/sign-in");
    mocks.auth.mockResolvedValue({ user: { email: "ana@acme.com" } });
    await expect(requireUser()).rejects.toThrow("REDIRECT:/sign-in");
  });

  it("devuelve el usuario con nombre e imagen en null cuando faltan", async () => {
    mocks.auth.mockResolvedValue({ user: { id: "u1", email: "ana@acme.com" } });
    await expect(requireUser()).resolves.toEqual({
      id: "u1",
      email: "ana@acme.com",
      name: null,
      image: null,
    });
  });
});

describe("requireWorkspace", () => {
  beforeEach(() => {
    mocks.auth.mockResolvedValue({ user: { id: "u1", email: "ana@acme.com", name: "Ana" } });
  });

  it("manda al onboarding a quien no tiene espacio de trabajo", async () => {
    mocks.findFirst.mockResolvedValue(null);
    await expect(requireWorkspace()).rejects.toThrow("REDIRECT:/onboarding");
  });

  it("busca la membresía más antigua del usuario", async () => {
    mocks.findFirst.mockResolvedValue({ role: "OWNER", workspace: { id: "w1" } });
    await requireWorkspace();
    expect(mocks.findFirst).toHaveBeenCalledWith({
      where: { userId: "u1" },
      include: { workspace: true },
      orderBy: { createdAt: "asc" },
    });
  });

  it("devuelve el usuario, su espacio de trabajo y su rol", async () => {
    mocks.findFirst.mockResolvedValue({ role: "MEMBER", workspace: { id: "w1", name: "Acme" } });
    const result = await requireWorkspace();
    expect(result.workspace).toEqual({ id: "w1", name: "Acme" });
    expect(result.role).toBe("MEMBER");
    expect(result.user.id).toBe("u1");
  });
});
