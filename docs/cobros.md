# Planes y cobros

Los precios viven en Stripe. Cercano solo sabe qué permite cada plan (`lib/plans.ts`), para poder mostrar
la página de precios y comprobar los límites antes de escribir.

| Plan | Precio | Personas | Contactos |
|---|---|---|---|
| Prueba | gratis por 14 días | 2 | 250 |
| Starter | $19 / mes | 3 | 2,000 |
| Equipo | $49 / mes | 10 | 20,000 |

Los puestos cuentan a los miembros más las invitaciones aún no aceptadas. Un espacio de trabajo que llegó a su
límite de contactos no puede agregar más hasta que cambie de plan; cuando termina la prueba, la app lo dice.

## Cómo cambia un plan

```mermaid
sequenceDiagram
  participant P as Dueño
  participant A as Cercano
  participant S as Stripe
  P->>A: elige un plan en los ajustes de cobros
  A->>S: crea una sesión de Checkout
  P->>S: paga
  S->>A: webhook: checkout completado, suscripción creada o actualizada
  A->>A: pone el plan del espacio de trabajo según la suscripción
```

El webhook (`app/api/stripe/webhook/route.ts`) es lo único que cambia un plan
(decisión 7 en `DECISIONES.md`). Las suscripciones activas, en prueba y con pago atrasado mantienen el plan pagado;
una suscripción terminada o un precio desconocido vuelven a los límites de la prueba. Cambiar la tarjeta o
cancelar se hace en el portal de clientes de Stripe.
