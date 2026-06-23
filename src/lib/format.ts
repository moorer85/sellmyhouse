export function formatCurrency(cents: number | null | undefined) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format((cents ?? 0) / 100);
}

export function formatDate(date: Date | null | undefined) {
  if (!date) return "Not set";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

export function formatDateTime(date: Date | null | undefined) {
  if (!date) return "Not set";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

export function centsFromDollars(value: FormDataEntryValue | null) {
  const normalized = String(value ?? "0").replace(/[$,]/g, "");
  const dollars = Number.parseFloat(normalized);
  return Number.isFinite(dollars) ? Math.round(dollars * 100) : 0;
}

export function dollarsFromCents(cents: number | null | undefined) {
  return ((cents ?? 0) / 100).toString();
}
