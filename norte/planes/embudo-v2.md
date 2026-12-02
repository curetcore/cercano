# Embudo v2

El tablero funciona, pero mover deals es lento y no te dice qué es probable que se cierre.
Este plan hace que el embudo sea más rápido de actualizar y más honesto con el pronóstico.

## O1. Un pronóstico honesto

**Por qué.** El valor del embudo abierto cuenta igual un deal en Prospecto que uno a punto de firmarse, así que el número del panel promete dinero que no va a llegar.

**Listo cuando.** El panel cuenta cada deal abierto según la probabilidad de su etapa, y cada deal muestra cómo llegó a donde está.

- [x] Darle a cada etapa una probabilidad de cierre (Prospecto 10%, Calificado 30%, Propuesta 60%)
- [x] Mostrar un pronóstico ponderado en el panel: cada deal abierto cuenta según la probabilidad de su etapa
- [x] Registrar cada cambio de etapa: desde dónde, hacia dónde, quién lo movió y cuándo
- [x] Mostrar el historial de etapas de un deal en su página

## O2. Mover deals con un solo gesto

**Por qué.** Abrir un deal para cambiarle la etapa son tres clics; en un tablero debería ser un solo arrastre.

**Listo cuando.** Un deal se arrastra a otra columna y el tablero lo muestra ahí al instante, mientras el cambio se guarda.

- [ ] Arrastrar un deal de una columna a otra en el tablero
- [ ] El tablero se actualiza al instante mientras el cambio se guarda en segundo plano

## O3. Un embudo a la medida de cada equipo

**Por qué.** Cinco etapas fijas sirven a la mayoría de los equipos pequeños, pero no a todos, y nadie ve dónde se atascan los deals.

**Listo cuando.** Un espacio de trabajo ve cuánto tiempo pasan los deals en cada etapa y puede cambiar el nombre de las etapas o agregar las suyas.

- [ ] Mostrar cuánto tiempo pasan los deals en cada etapa en promedio
- [ ] Dejar que un espacio de trabajo cambie el nombre de las etapas o agregue las suyas
