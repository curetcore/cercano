# Decisiones

Lo que se decidió en Cercano y por qué. Una decisión nueva va al final con el siguiente número; cuando
una cambia a otra, la fila vieja lo dice. No se borra nada.

| # | Decisión | Fecha | Estado | Qué la cambió |
|---|---|---|---|---|
| 1 | Un espacio de trabajo por equipo, con un precio mensual fijo | 2026-12-01 | Vigente | |
| 2 | Inicio de sesión solo con Google | 2026-12-01 | Vigente | |
| 3 | Server actions en vez de una API REST | 2026-12-01 | Vigente | |
| 4 | Cinco etapas fijas en el embudo | 2026-12-01 | Vigente, hasta que el embudo v2 deje que un espacio de trabajo les cambie el nombre | |
| 5 | El dinero se guarda en centavos, como enteros | 2026-12-01 | Vigente | |
| 6 | Los seguimientos salen de una ruta de cron, no de una cola | 2026-12-01 | Vigente | |
| 7 | El plan de un espacio de trabajo solo cambia mediante el webhook de Stripe | 2026-12-01 | Vigente | |

## 1. Un espacio de trabajo por equipo, con un precio mensual fijo

Los equipos pequeños no quieren sacar cuentas por puesto. En cambio, cada plan tiene un límite de puestos
y uno de contactos (`lib/plans.ts`), y el precio no cambia cuando alguien se une.

## 2. Inicio de sesión solo con Google

No hay contraseñas que guardar ni restablecer, y todo equipo pequeño ya tiene cuentas de Google. Un formulario
de registro sería una cosa más que proteger sin ganar nada.

## 3. Server actions en vez de una API REST

Todavía no hay API pública, así que los formularios llaman al servidor directamente. Aparte de la ruta propia
de Auth.js, el webhook de Stripe y el cron de recordatorios son los únicos route handlers.

## 4. Cinco etapas fijas en el embudo

Prospecto, Calificado, Propuesta, Ganado y Perdido cubren cómo venden los equipos pequeños. Dejar que un espacio
de trabajo les cambie el nombre o agregue las suyas está planeado en `norte/planes/embudo-v2.md`, para cuando alguien lo pida.

## 5. El dinero se guarda en centavos, como enteros

Sin redondeos de punto flotante en los valores de los negocios ni en el pronóstico. El formato en dólares se aplica solo
en pantalla (`lib/format.ts`).

## 6. Los seguimientos salen de una ruta de cron, no de una cola

Una ruta que un programador externo llama cada 15 minutos basta a este tamaño, y no necesita ningún servicio
extra. Si una corrida falla, los recordatorios se quedan sin enviar y la siguiente corrida los reintenta.

## 7. El plan de un espacio de trabajo solo cambia mediante el webhook de Stripe

La app nunca pone un plan por su cuenta cuando vuelve de una página de pago: Stripe es la única fuente de
verdad, así que una tarjeta cancelada o una renovación fallida no pueden dejar a un espacio de trabajo en un plan que no paga.
