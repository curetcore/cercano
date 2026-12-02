# Hallazgos

Lo que los agentes encontraron mal en Cercano, una tarea por cosa con su prueba. Una tarea se marca en el
commit que la arregla; la que no se va a arreglar se marca `- [-]` con el motivo al lado.

## Abiertos

- [ ] broken: dos corridas del cron que se solapan leen los mismos seguimientos vencidos antes de que alguna los marque como enviados, así que la persona recibe el correo dos veces (app/api/cron/reminders/route.ts:29)
- [ ] broken: si falla el envío del correo de invitación, la invitación ya quedó guardada, pero quien agrega al compañero ve una página de error en vez de un mensaje (lib/actions/team.ts:53)
- [ ] missing: los ids de registros que se pasan a acciones como "borrar" o "marcar como hecho" no pasan por Zod; solo llegan a consultas filtradas por espacio de trabajo, así que un id malo no encuentra nada, pero no se valida de entrada (lib/actions/reminders.ts:45)
