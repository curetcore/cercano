# Cómo está hecho Cercano

Cercano es una sola app de Next.js. Las páginas se renderizan en el servidor, los formularios llaman a server
actions, y los únicos route handlers son Auth.js, el webhook de Stripe y el cron de recordatorios.

```mermaid
flowchart LR
  Persona -->|inicio de sesión con Google| App[App de Next.js]
  App -->|server actions| Lib[lib: datos, acciones, reglas]
  Lib --> DB[(PostgreSQL)]
  Lib -->|correos| Resend
  Stripe -->|webhook| App
  Programador -->|cada 15 min| Cron[ruta de cron] --> Lib
```

## Las capas

| Carpeta | Qué va ahí | Qué puede importar |
|---|---|---|
| `app/` | Rutas: `(marketing)` páginas públicas, `(app)` el producto con sesión iniciada, `api/` webhooks y cron | todo |
| `components/` | UI, agrupada por funcionalidad; `components/ui` guarda las primitivas compartidas | `lib`, otros componentes |
| `lib/` | Todo lo que no es UI: acceso a datos, server actions, validación, cobros, reglas | solo `lib` (ESLint lo hace cumplir) |
| `emails/` | Plantillas de React Email | `lib` |
| `prisma/` | El esquema y sus migraciones | — |

## Por dónde va una petición

1. Una página de `app/(app)` llama a `requireWorkspace()` (`lib/session.ts`), que manda a iniciar sesión a quien
   no tiene sesión y al onboarding a quien no tiene espacio de trabajo.
2. Lee mediante `lib/data/*`, siempre pasando el id del espacio de trabajo actual.
3. Un formulario envía a una server action de `lib/actions/*`, que valida los datos con un esquema Zod
   de `lib/validations` antes de escribir.
4. La acción revalida las páginas que muestran lo que cambió.

## Cada registro pertenece a un espacio de trabajo

Empresas, contactos, negocios, actividades, recordatorios e invitaciones llevan un `workspaceId`, y toda
consulta filtra por él. Eso es lo que impide que un equipo vea los datos de otro, así que una consulta
nueva que lo olvide es un bug aunque parezca funcionar.
