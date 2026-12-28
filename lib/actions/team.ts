"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import TeamInviteEmail from "@/emails/team-invite";
import { db } from "@/lib/db";
import { seatUsage } from "@/lib/data/team";
import { appUrl, sendEmail } from "@/lib/email";
import { formValues, invalid, type FormState } from "@/lib/form-state";
import { PLANS, canAddSeat } from "@/lib/plans";
import { requireUser, requireWorkspace } from "@/lib/session";
import { createToken, hashToken } from "@/lib/tokens";
import { inviteSchema } from "@/lib/validations/invite";

const INVITE_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export async function inviteMember(_prev: FormState, formData: FormData): Promise<FormState> {
  const { user, workspace, role } = await requireWorkspace();
  if (role !== "OWNER") return { error: "Solo los dueños pueden invitar personas." };

  const parsed = inviteSchema.safeParse(formValues(formData));
  if (!parsed.success) return invalid(parsed.error);
  const { email } = parsed.data;

  const now = new Date();
  if (!canAddSeat(workspace.plan, await seatUsage(workspace.id, now))) {
    return {
      error: `Tu plan ${PLANS[workspace.plan].name} incluye ${PLANS[workspace.plan].seats} puestos. Cambia de plan para agregar más personas.`,
    };
  }

  const alreadyMember = await db.membership.count({
    where: { workspaceId: workspace.id, user: { email } },
  });
  if (alreadyMember > 0) return { fieldErrors: { email: ["Ya está en el equipo"] } };

  const token = createToken();
  // Volver a invitar a alguien reemplaza su enlace anterior.
  await db.$transaction([
    db.invite.deleteMany({ where: { workspaceId: workspace.id, email, acceptedAt: null } }),
    db.invite.create({
      data: {
        email,
        role: parsed.data.role,
        tokenHash: hashToken(token),
        expiresAt: new Date(now.getTime() + INVITE_TTL_MS),
        workspaceId: workspace.id,
        invitedById: user.id,
      },
    }),
  ]);

  revalidatePath("/settings/team");

  try {
    await sendEmail({
      to: email,
      subject: `${user.name ?? user.email} te invitó a ${workspace.name} en Cercano`,
      react: TeamInviteEmail({
        inviterName: user.name ?? user.email,
        workspaceName: workspace.name,
        acceptUrl: appUrl(`/invite/${token}`),
      }),
    });
  } catch (error) {
    // La invitación ya quedó guardada; volver a invitar reemplaza el enlace y reintenta el correo.
    console.error("[team] no se pudo enviar la invitación a", email, error);
    return {
      error: `La invitación quedó guardada, pero no pudimos enviar el correo a ${email}. Inténtalo de nuevo en unos minutos.`,
    };
  }

  return { ok: true };
}

export async function revokeInvite(id: string): Promise<void> {
  const { workspace, role } = await requireWorkspace();
  if (role !== "OWNER") return;
  await db.invite.deleteMany({ where: { id, workspaceId: workspace.id, acceptedAt: null } });
  revalidatePath("/settings/team");
}

export async function removeMember(membershipId: string): Promise<void> {
  const { user, workspace, role } = await requireWorkspace();
  if (role !== "OWNER") return;

  const membership = await db.membership.findFirst({
    where: { id: membershipId, workspaceId: workspace.id },
    select: { userId: true },
  });
  // Los dueños no se pueden quitar a sí mismos; el espacio de trabajo se quedaría sin dueño.
  if (!membership || membership.userId === user.id) return;

  await db.membership.delete({ where: { id: membershipId } });
  revalidatePath("/settings/team");
}

export async function acceptInvite(token: string): Promise<void> {
  const user = await requireUser();
  const invite = await db.invite.findUnique({ where: { tokenHash: hashToken(token) } });

  if (!invite || invite.acceptedAt || invite.expiresAt < new Date()) {
    redirect(`/invite/${token}?error=expired`);
  }
  if (invite.email !== user.email.toLowerCase()) {
    redirect(`/invite/${token}?error=wrong-account`);
  }

  await db.$transaction([
    db.membership.upsert({
      where: { userId_workspaceId: { userId: user.id, workspaceId: invite.workspaceId } },
      create: { userId: user.id, workspaceId: invite.workspaceId, role: invite.role },
      update: {},
    }),
    db.invite.update({ where: { id: invite.id }, data: { acceptedAt: new Date() } }),
  ]);

  redirect("/dashboard");
}
