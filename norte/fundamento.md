# Cercano

## Qué es

Cercano es un CRM ligero. Guarda contactos, empresas y negocios en un solo lugar, muestra el
embudo como un tablero, registra cada nota y llamada en el registro al que pertenece y te escribe cuando
toca dar seguimiento. Un equipo lo deja listo en un minuto en vez de configurarlo durante una semana.

## Para quién es

Equipos pequeños, de 2 a 10 personas, que le venden a otras empresas. Una hoja de cálculo de
contactos ya les queda chica, pero no quieren una gran herramienta de ventas con campos que nadie llena. Pagan un solo precio
mensual fijo por espacio de trabajo, no por puesto.

## Cómo corre

- **Una sola app de Next.js** (App Router, React 19, server actions). No hay un backend aparte ni
  API pública: los formularios llaman al servidor directamente.
- **PostgreSQL con Prisma.** Cada registro pertenece a un espacio de trabajo, y cada consulta se filtra
  por el id del espacio de trabajo actual.
- **Inicio de sesión con Google mediante Auth.js**, con las sesiones guardadas en la base de datos.
- **Stripe** para los cobros: Checkout para suscribirse, el portal de clientes para cambiar la tarjeta o cancelar,
  y un webhook (`app/api/stripe/webhook`) que mantiene al día el plan de cada espacio de trabajo.
- **Resend** envía los correos de bienvenida, invitación y seguimiento, escritos con React Email.
- **Una ruta de cron** (`app/api/cron/reminders`) envía por correo los seguimientos que vencen. Un programador externo
  la llama cada 15 minutos.

Los módulos, y de qué se encarga cada uno:

| Módulo | De qué se encarga | Dónde vive |
|---|---|---|
| Contactos y empresas | Las personas con las que hablas y las empresas donde trabajan | `app/(app)/contacts`, `app/(app)/companies`, `lib/data/contacts.ts` |
| Negocios | Oportunidades con un valor, que pasan por cinco etapas en un tablero | `app/(app)/deals`, `lib/pipeline.ts` |
| Actividades | Notas, llamadas, correos y reuniones en un contacto o un negocio | `components/activities`, `lib/data/activities.ts` |
| Recordatorios | Seguimientos con fecha de vencimiento, y la tarea que los envía por correo | `app/(app)/reminders`, `lib/reminders.ts`, `app/api/cron/reminders` |
| Panel | Negocios ganados este mes, embudo abierto, pronóstico ponderado, seguimientos pendientes | `app/(app)/dashboard`, `lib/data/dashboard.ts` |
| Equipo | Miembros de un espacio de trabajo e invitaciones por correo | `app/(app)/settings/team`, `lib/actions/team.ts` |
| Cobros | Planes, sus límites, Checkout, el portal y el webhook | `lib/plans.ts`, `lib/billing.ts`, `app/api/stripe` |
| Sitio de marketing | Inicio público, precios y novedades | `app/(marketing)` |

## Las reglas

- `lib` no importa de `components`
- `lib` no importa de `app`
- `emails` no importa de `app`
- `process.env` se lee solo en `lib/env.ts`, que lo valida con Zod. La única excepción es `prisma.config.ts`, que la CLI de Prisma carga por su cuenta
- Cada sección bajo `app/(app)` tiene su propio `loading.tsx` y su propio `error.tsx`
- Toda server action que recibe datos de un formulario los valida con un esquema Zod de `lib/validations` antes de tocar la base de datos
- El código de `lib/data` y `lib/actions` llega a los registros a través del id del espacio de trabajo actual. Las únicas excepciones son crear un espacio de trabajo y aceptar una invitación
- El dinero se guarda en centavos, como enteros

## Lo que no se toca

- **Las cinco etapas del embudo** (Prospecto, Calificado, Propuesta, Ganado, Perdido). Las etapas a la medida se planean,
  no se improvisan: ver `norte/planes/embudo-v2.md`.
- **El inicio de sesión es solo con Google.** Sin contraseñas ni formulario de registro.
- **Un solo precio fijo por espacio de trabajo.** Sin cobro por puesto.
- **El plan de un espacio de trabajo solo cambia mediante el webhook de Stripe**, nunca desde la propia app.

## Los documentos que mandan

- `DECISIONES.md`: lo que se decidió y por qué, una fila por decisión.
- `norte/planes/`: los planes en curso, con sus tareas.
- `norte/planes/hallazgos.md`: lo que se encontró mal en el proyecto, una tarea por cosa.
- `docs/`: cómo funciona cada parte, para quien se una al equipo.
- `README.md`: cómo correrlo en local.
