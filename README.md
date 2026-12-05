# Cercano

Un CRM ligero para equipos pequeños. Contactos y empresas, negocios en un tablero de embudo,
notas y llamadas en cada registro, recordatorios de seguimiento por correo, invitaciones al equipo y cobros
con Stripe. Hecho para dejarlo listo en un minuto, no para configurarlo durante una semana.

Para qué sirve Cercano y las reglas que todo cambio respeta viven en [`norte/fundamento.md`](norte/fundamento.md).
Lo que se decidió y por qué está en [`DECISIONES.md`](DECISIONES.md), los planes en curso están en
[`norte/planes/`](norte/planes), y cómo funciona cada parte está en [`docs/`](docs).

## Stack

- Next.js 16 (App Router, server actions), React 19, TypeScript (estricto)
- Tailwind CSS v4, Heroicons
- PostgreSQL con Prisma 7 (`@prisma/adapter-pg`)
- Auth.js v5 con inicio de sesión de Google y sesiones en la base de datos
- Stripe Checkout, el portal de clientes y webhooks para los cobros
- Resend y React Email para los correos de recordatorio, invitación y bienvenida
- Zod para validar, Vitest para las pruebas

## Estructura del proyecto

```
app/          rutas: (marketing) páginas públicas, (app) el producto con sesión iniciada, api/ webhooks y cron
components/   UI, agrupada por funcionalidad; components/ui guarda las primitivas pequeñas compartidas
lib/          todo lo que no es UI: acceso a datos, server actions, validación, cobros, reglas
emails/       plantillas de React Email
prisma/       esquema y migraciones
docs/         cómo funciona cada parte: arquitectura, modelo de datos, embudo, recordatorios, cobros, equipo
norte/        qué es Cercano, sus reglas, sus planes y lo que se encontró mal
```

## Correrlo en local

Necesitas Node 24+ (trae npm 11, que fue el que escribió el lock) y una base de datos PostgreSQL.

```bash
npm install                 # también genera el cliente de Prisma
cp .env.example .env        # luego llena los valores
npx prisma migrate dev      # crea las tablas
npm run dev                 # http://localhost:3000
```

Para el inicio de sesión, crea un cliente OAuth en Google Cloud con
`http://localhost:3000/api/auth/callback/google` como URI de redirección.

Para los cobros, crea dos precios mensuales en Stripe (Starter y Equipo), pon sus ids en `.env` y
reenvía los webhooks mientras desarrollas:

```bash
stripe listen --forward-to localhost:3000/api/stripe/webhook
```

Los correos de recordatorio salen cuando algo llama a la ruta del cron. Apunta cualquier programador a ella cada
15 minutos:

```bash
curl -H "Authorization: Bearer $CRON_SECRET" http://localhost:3000/api/cron/reminders
```

## Comprobaciones

```bash
npm run typecheck   # tsc --noEmit
npm run lint        # eslint
npm test            # vitest
```

Las pruebas cubren las reglas en las que es fácil equivocarse: el valor del embudo, el pronóstico ponderado
y los cambios de etapa (`lib/pipeline.test.ts`), los límites de los planes y el estado de la suscripción
(`lib/plans.test.ts`), y cuándo se programan y se envían los seguimientos (`lib/reminders.test.ts`).
