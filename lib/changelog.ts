export type ChangelogEntry = {
  /** Fecha ISO, AAAA-MM-DD. */
  date: string;
  title: string;
  changes: string[];
};

/** Lo más nuevo primero. Se muestra en la página pública /changelog. */
export const CHANGELOG: ChangelogEntry[] = [
  {
    date: "2026-12-01",
    title: "Cercano abre sus puertas",
    changes: [
      "Contactos y empresas, con búsqueda",
      "Deals en un tablero de embudo: Prospecto, Calificado, Propuesta, Ganado y Perdido",
      "Notas, llamadas, correos y reuniones registrados en cualquier contacto o deal",
      "Recordatorios de seguimiento, enviados por correo la mañana en que vencen",
      "Invita a tu equipo por correo",
      "Planes Starter y Equipo, pagados con Stripe",
    ],
  },
];
