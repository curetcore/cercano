import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { Button } from "@/components/ui/button";
import { acceptInvite } from "@/lib/actions/team";

export const metadata: Metadata = { title: "Únete a tu equipo" };

const errors: Record<string, string> = {
  expired: "Esta invitación venció o ya se usó. Pídele a tu compañero que te envíe una nueva.",
  "wrong-account": "Esta invitación se envió a otro correo. Entra con la cuenta de Google a la que se envió.",
};

export default async function InvitePage({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { token } = await params;
  const { error } = await searchParams;
  const session = await auth();
  if (!session?.user) {
    redirect(`/sign-in?callbackUrl=${encodeURIComponent(`/invite/${token}`)}`);
  }

  return (
    <main className="flex min-h-dvh items-center justify-center px-6">
      <div className="flex w-full max-w-sm flex-col gap-4 rounded-xl bg-white p-8 shadow-sm ring-1 ring-zinc-200">
        <h1 className="text-xl font-semibold tracking-tight">Únete a tu equipo en Cercano</h1>
        {error && errors[error] ? (
          <p className="text-sm text-red-600">{errors[error]}</p>
        ) : (
          <>
            <p className="text-sm text-zinc-600">Iniciaste sesión como {session.user.email}.</p>
            <form action={acceptInvite.bind(null, token)}>
              <Button type="submit" className="w-full">
                Aceptar invitación
              </Button>
            </form>
          </>
        )}
      </div>
    </main>
  );
}
