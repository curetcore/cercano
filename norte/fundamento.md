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
- **Panel**: la pantalla de inicio. Deals ganados este mes, valor del embudo abierto, seguimientos pendientes.
- **Equipo**: miembros de un espacio de trabajo e invitaciones por correo.
- **Cobros**: planes, Stripe Checkout, el portal de clientes de Stripe y el webhook que mantiene
  el plan al día.
- **Sitio de marketing**: páginas públicas de inicio, precios y novedades.

## Las reglas

- `process.env` se lee solo en `lib/env.ts` (y en `prisma.config.ts`, que la CLI de Prisma
  carga por su cuenta).

## Decisiones

- **Un espacio de trabajo por equipo, precio fijo.** Los equipos pequeños no quieren sacar cuentas por puesto; cada plan tiene
  en cambio un límite de puestos y de contactos.
- **Solo inicio de sesión con Google.** No hay contraseñas que guardar ni restablecer, y todo equipo pequeño ya tiene
  cuentas de Google.
- **Server actions en vez de una API REST.** Todavía no hay API pública, así que los formularios llaman al servidor
  directamente. Los webhooks y el cron son los únicos route handlers.
- **Etapas fijas en el embudo.** Cinco etapas cubren cómo venden los equipos pequeños. Las etapas a la medida pueden esperar
  hasta que alguien las pida.
- **El dinero se guarda en centavos, como enteros.** Sin redondeos de punto flotante en los valores de los deals.
