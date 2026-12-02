# El embudo

Un deal pasa por cinco etapas: Prospecto, Calificado, Propuesta, Ganado y Perdido. Las reglas viven en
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

El tablero muestra el camino habitual, pero un deal se puede mover a cualquier etapa, incluso de vuelta a una
abierta cuando regresa un cliente perdido.

## Lo que cuenta el panel

- **Embudo abierto**: el valor de cada deal que no está ganado ni perdido.
- **Pronóstico ponderado**: cada deal abierto cuenta según la probabilidad de cierre de su etapa — Prospecto 10%,
  Calificado 30%, Propuesta 60% — redondeado a centavos enteros por deal.
- **Ganado este mes**: los deals ganados en el mes calendario actual, en UTC.

## Mover un deal

`moveDealStage` (`lib/actions/deals.ts`) le pregunta a `planStageMove` qué cambia: cerrar un deal marca
`closedAt`, reabrirlo borra la marca, y moverlo a la misma etapa no hace nada. Cada cambio se
guarda como un `DealStageChange`, que es el historial que se muestra en la página del deal.

Lo que viene para el embudo — arrastrar deals en el tablero, tiempo por etapa, etapas a la medida —
está en `norte/planes/embudo-v2.md`.
