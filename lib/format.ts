const currency = new Intl.NumberFormat("es-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

const shortDate = new Intl.DateTimeFormat("es-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  // Fechas como el "cierre previsto" se guardan a medianoche UTC; formatearlas en la
  // zona horaria local del servidor mostraría el día anterior.
  timeZone: "UTC",
});

export function formatCents(cents: number): string {
  return currency.format(cents / 100);
}

export function formatDate(date: Date): string {
  return shortDate.format(date);
}

const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;
const days = new Intl.NumberFormat("es-US", { maximumFractionDigits: 1 });

/** Una duración en palabras: horas por debajo de un día, días (con un decimal) por encima. */
export function formatDuration(ms: number): string {
  if (ms < HOUR_MS) return "menos de una hora";
  if (ms < DAY_MS) {
    const hours = Math.floor(ms / HOUR_MS);
    return `${hours} ${hours === 1 ? "hora" : "horas"}`;
  }
  const value = ms / DAY_MS;
  return `${days.format(value)} ${days.format(value) === "1" ? "día" : "días"}`;
}

export function contactName(contact: { firstName: string; lastName: string | null }): string {
  return [contact.firstName, contact.lastName].filter(Boolean).join(" ");
}
