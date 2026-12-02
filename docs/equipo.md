# Equipo e invitaciones

Un espacio de trabajo tiene uno o más miembros, cada uno `OWNER` o `MEMBER`. Los dueños invitan personas desde
**Ajustes → Equipo**.

1. El dueño escribe un correo y un rol. Si el plan no tiene puestos libres, la invitación se rechaza con
   el límite del plan.
2. Cercano guarda la invitación con un token con hash que vence en 7 días. Volver a invitar a la misma persona
   reemplaza el enlace anterior.
3. Envía el enlace por correo (`emails/team-invite.tsx`).
4. Quien abre `/invite/<token>` e inicia sesión con ese correo se une al espacio de trabajo.

Los dueños pueden revocar una invitación pendiente. La primera vez que alguien inicia sesión, Cercano envía un correo de bienvenida.

**Problema conocido:** si falla el envío del correo de invitación, la invitación queda guardada pero el dueño ve una
página de error. Está anotado en `norte/planes/hallazgos.md`.
