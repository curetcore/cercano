import { createHash, randomBytes } from "node:crypto";

/** Un token aleatorio y seguro para URL, para los enlaces que se envían por correo. */
export function createToken(): string {
  return randomBytes(32).toString("base64url");
}

/** Lo que guardamos en vez del token, para que una filtración de la base de datos no filtre enlaces que funcionen. */
export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}
