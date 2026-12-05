# Recordatorios

Un seguimiento es un recordatorio con fecha de vencimiento, en un contacto, en un negocio o suelto. Las reglas
de programación están en `lib/reminders.ts`, con sus pruebas en `lib/reminders.test.ts`.

## Cuándo vencen

Los recordatorios salen a una sola hora del día, las 13:00 UTC: de mañana en toda América y de tarde en Europa.
Por eso cada fecha de vencimiento se ajusta a esa hora, y una fecha que cae sábado o domingo pasa al
lunes siguiente. Las opciones rápidas son mañana, en 3 días y la próxima semana.

## Cómo se envían

```mermaid
sequenceDiagram
  participant S as Programador
  participant C as /api/cron/reminders
  participant DB as PostgreSQL
  participant R as Resend
  S->>C: GET con el secreto del cron, cada 15 min
  C->>DB: recordatorios vencidos sin enviar ni hechos (200 como máximo)
  C->>R: un correo por persona, con la lista de sus seguimientos
  C->>DB: los marca como enviados
```

La ruta compara el encabezado `Authorization` con `CRON_SECRET` en tiempo constante. Si un correo
falla, sus recordatorios se quedan sin enviar y la próxima corrida lo vuelve a intentar. Cuando había más de 200 vencidos,
la respuesta dice `more: true` para que el programador vuelva a llamar.

**Problema conocido:** dos corridas que se solapan pueden enviar los mismos recordatorios antes de que alguna los marque
como enviados. Está anotado en `norte/planes/hallazgos.md`.
