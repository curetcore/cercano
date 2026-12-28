import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  membershipCount: vi.fn(async () => 0),
  inviteDeleteMany: vi.fn(),
  inviteCreate: vi.fn(),
  transaction: vi.fn(async () => []),
  sendEmail: vi.fn(),
  revalidatePath: vi.fn(),
}));

vi.mock("next/cache", () => ({ revalidatePath: mocks.revalidatePath }));
vi.mock("next/navigation", () => ({ redirect: vi.fn() }));
vi.mock("@/lib/session", () => ({
  requireUser: vi.fn(),
  requireWorkspace: vi.fn(async () => ({
    user: { id: "u1", name: "Ana", email: "ana@acme.com" },
    workspace: { id: "w1", name: "Acme", plan: "TRIAL" },
    role: "OWNER",
  })),
}));
vi.mock("@/lib/data/team", () => ({
  seatUsage: vi.fn(async () => ({ members: 1, pendingInvites: 0 })),
}));
vi.mock("@/lib/email", () => ({
  appUrl: (path: string) => `https://cercano.test${path}`,
  sendEmail: mocks.sendEmail,
}));
vi.mock("@/emails/team-invite", () => ({ default: vi.fn(() => null) }));
vi.mock("@/lib/db", () => ({
  db: {
    membership: { count: mocks.membershipCount },
    invite: { deleteMany: mocks.inviteDeleteMany, create: mocks.inviteCreate },
    $transaction: mocks.transaction,
  },
}));

const { inviteMember } = await import("./team");

function form(values: Record<string, string>): FormData {
  const data = new FormData();
  for (const [key, value] of Object.entries(values)) data.set(key, value);
  return data;
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("inviteMember", () => {
  it("guarda la invitación, envía el correo y devuelve ok", async () => {
    mocks.sendEmail.mockResolvedValueOnce("email_1");
    await expect(inviteMember({}, form({ email: "Beto@Acme.com" }))).resolves.toEqual({ ok: true });
    expect(mocks.transaction).toHaveBeenCalledTimes(1);
    expect(mocks.sendEmail).toHaveBeenCalledWith(expect.objectContaining({ to: "beto@acme.com" }));
  });

  it("devuelve un mensaje en vez de lanzar cuando falla el correo, con la invitación ya guardada", async () => {
    vi.spyOn(console, "error").mockImplementationOnce(() => {});
    mocks.sendEmail.mockRejectedValueOnce(new Error("Resend caído"));

    const state = await inviteMember({}, form({ email: "beto@acme.com" }));

    expect(state.ok).toBeUndefined();
    expect(state.error).toContain("La invitación quedó guardada");
    expect(mocks.transaction).toHaveBeenCalledTimes(1);
    expect(mocks.revalidatePath).toHaveBeenCalledWith("/settings/team");
  });
});
