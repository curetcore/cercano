# Cercano

Cercano es un CRM ligero para equipos pequeños (de 2 a 10 personas) que le venden a otras empresas
y a los que una hoja de cálculo ya les queda chica, pero no quieren configurar una gran herramienta de ventas.
Guarda contactos, empresas y deals en un solo lugar, muestra el embudo como un tablero y
te escribe cuando toca dar seguimiento. Los equipos pagan un precio mensual fijo por espacio de trabajo.

## Módulos

- **Contactos y empresas**: las personas con las que hablas y las empresas donde trabajan.
- **Deals**: oportunidades con un valor, que pasan por cinco etapas (Prospecto, Calificado,
  Propuesta, Ganado, Perdido), mostradas como un tablero.
- **Actividades**: notas, llamadas, correos y reuniones registrados en un contacto o un deal.
- **Recordatorios**: seguimientos con fecha de vencimiento; una tarea programada los envía por correo cuando vencen.
- **Panel**: la pantalla de inicio. Deals ganados este mes, valor del embudo abierto, un pronóstico
  ponderado y seguimientos pendientes.
- **Equipo**: miembros de un espacio de trabajo e invitaciones por correo.
- **Cobros**: planes, Stripe Checkout, el portal de clientes de Stripe y el webhook que mantiene
  el plan al día.
- **Sitio de marketing**: páginas públicas de inicio, precios y novedades.

## Las reglas

- `lib` no importa de `components` ni de `app`. ESLint lo hace cumplir (`eslint.config.mjs`).
- Cada sección bajo `app/(app)` (dashboard, contacts, companies, deals, reminders, settings)
  tiene su propio `loading.tsx` y su propio `error.tsx`.
- `process.env` se lee solo en `lib/env.ts`, que lo valida con Zod. La única excepción es
  `prisma.config.ts`, que la CLI de Prisma carga por su cuenta.
- Toda server action que recibe datos de un formulario los valida con un esquema Zod antes de tocar la
  base de datos. Los esquemas viven en `lib/validations`, salvo la elección de plan de un solo campo en
  `lib/actions/billing.ts`.
- El código de `lib/data` y `lib/actions` llega a los registros a través del id del espacio de trabajo actual.
  Las excepciones son crear un espacio de trabajo y aceptar una invitación, que pasan antes de que
  pertenezcas a uno.

Donde el código todavía no cumple esto del todo: los ids de registros que se pasan a acciones como "borrar" o
"marcar como hecho" no pasan por Zod. Solo se usan dentro de una consulta que también está
filtrada por espacio de trabajo, así que un id malo no encuentra nada, pero no se valida de entrada.

## Decisiones

- **Un espacio de trabajo por equipo, precio fijo.** Los equipos pequeños no quieren sacar cuentas por puesto; cada plan tiene
  en cambio un límite de puestos y de contactos.
- **Solo inicio de sesión con Google.** No hay contraseñas que guardar ni restablecer, y todo equipo pequeño ya tiene
  cuentas de Google.
- **Server actions en vez de una API REST.** Todavía no hay API pública, así que los formularios llaman al servidor
  directamente. Aparte de la ruta propia de Auth.js, el webhook de Stripe y el cron de recordatorios son los
  únicos route handlers.
- **Etapas fijas en el embudo.** Cinco etapas cubren cómo venden los equipos pequeños. Las etapas a la medida pueden esperar
  hasta que alguien las pida.
- **El dinero se guarda en centavos, como enteros.** Sin redondeos de punto flotante en los valores de los deals.
