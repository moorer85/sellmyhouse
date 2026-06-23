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

export function formatFileSize(bytes: number | null | undefined) {
  const size = bytes ?? 0;
  if (size <= 0) return "No file size";
  const units = ["B", "KB", "MB", "GB"];
  const unitIndex = Math.min(Math.floor(Math.log(size) / Math.log(1024)), units.length - 1);
  const value = size / 1024 ** unitIndex;
  return `${value.toFixed(value >= 10 || unitIndex === 0 ? 0 : 1)} ${units[unitIndex]}`;
}
