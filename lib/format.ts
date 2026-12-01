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

export function contactName(contact: { firstName: string; lastName: string | null }): string {
  return [contact.firstName, contact.lastName].filter(Boolean).join(" ");
}
