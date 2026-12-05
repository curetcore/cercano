# El modelo de datos

El esquema es `prisma/schema.prisma`. El dinero se guarda en centavos, como enteros.

```mermaid
erDiagram
  Workspace ||--o{ Membership : tiene
  User ||--o{ Membership : tiene
  Workspace ||--o{ Invite : envía
  Workspace ||--o{ Company : posee
  Company ||--o{ Contact : emplea
  Workspace ||--o{ Deal : posee
  Contact ||--o{ Deal : "está en"
  Deal ||--o{ DealStageChange : registra
  Contact ||--o{ Activity : registra
  Deal ||--o{ Activity : registra
  Contact ||--o{ Reminder : tiene
  Deal ||--o{ Reminder : tiene
```

| Modelo | Qué es |
|---|---|
| `Workspace` | Un equipo. Tiene un plan (`TRIAL`, `STARTER` o `TEAM`) y su cliente y su suscripción de Stripe |
| `Membership` | Una persona en un espacio de trabajo, como `OWNER` o `MEMBER` |
| `Invite` | Una invitación pendiente: el correo, el rol, un token con hash y cuándo vence (7 días) |
| `Company`, `Contact` | Las empresas y las personas que trabajan en ellas |
| `Deal` | Una oportunidad: un título, un valor en centavos, una etapa y, una vez ganada o perdida, `closedAt` |
| `DealStageChange` | Una fila por cada cambio de etapa: desde dónde, hacia dónde, quién y cuándo |
| `Activity` | Una nota, llamada, correo o reunión en un contacto o un negocio |
| `Reminder` | Un seguimiento: para quién es, cuándo vence, y cuándo se envió y se completó |

`User`, `Account`, `Session` y `VerificationToken` son las tablas que Auth.js necesita para el inicio de sesión con Google.
