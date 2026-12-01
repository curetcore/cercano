import "server-only";
import { Resend } from "resend";
import { env } from "@/lib/env";

const resend = new Resend(env.RESEND_API_KEY);

type SendEmailInput = {
  to: string;
  subject: string;
  react: React.ReactElement;
};

/** Envía un correo con Resend. Lanza un error si Resend lo rechaza, para que quien llama decida qué hacer. */
export async function sendEmail({ to, subject, react }: SendEmailInput): Promise<string> {
  const { data, error } = await resend.emails.send({ from: env.EMAIL_FROM, to, subject, react });
  if (error || !data) {
    throw new Error(`Resend rechazó el correo a ${to}: ${error?.message ?? "sin respuesta"}`);
  }
  return data.id;
}

export function appUrl(path: string): string {
  return new URL(path, env.APP_URL).toString();
}
