# El embudo

Un negocio pasa por cinco etapas: Prospecto, Calificado, Propuesta, Ganado y Perdido. Las reglas viven en
`lib/pipeline.ts`, con sus pruebas en `lib/pipeline.test.ts`.

```mermaid
flowchart LR
  Lead[Prospecto] --> Qualified[Calificado] --> Proposal[Propuesta] --> Won[Ganado]
  Proposal --> Lost[Perdido]
  subgraph open [Abiertos: cuentan en el embudo]
    Lead
    Qualified
    Proposal
  end
  subgraph closed [Cerrados: marcados con closedAt]
    Won
    Lost
  end
```

El tablero muestra el camino habitual, pero un negocio se puede mover a cualquier etapa, incluso de vuelta a una
abierta cuando regresa un cliente perdido.

## Lo que cuenta el panel

- **Embudo abierto**: el valor de cada negocio que no está ganado ni perdido.
- **Pronóstico ponderado**: cada negocio abierto cuenta según la probabilidad de cierre de su etapa — Prospecto 10%,
  Calificado 30%, Propuesta 60% — redondeado a centavos enteros por negocio.
- **Ganado este mes**: los negocios ganados en el mes calendario actual, en UTC.

## Mover un negocio

`moveDealStage` (`lib/actions/deals.ts`) le pregunta a `planStageMove` qué cambia: cerrar un negocio marca
`closedAt`, reabrirlo borra la marca, y moverlo a la misma etapa no hace nada. Cada cambio se
guarda como un `DealStageChange`, que es el historial que se muestra en la página del negocio.

Lo que viene para el embudo — arrastrar negocios en el tablero, tiempo por etapa, etapas a la medida —
está en `norte/planes/embudo-v2.md`.
