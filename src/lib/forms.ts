export function requiredString(formData: FormData, key: string) {
  const value = String(formData.get(key) ?? "").trim();
  if (!value) throw new Error(`${key} is required`);
  return value;
}

export function optionalString(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

export function optionalDate(formData: FormData, key: string) {
  const value = optionalString(formData, key);
  return value ? new Date(value) : null;
}

export function optionalDateTime(formData: FormData, key: string) {
  const value = optionalString(formData, key);
  return value ? new Date(value) : new Date();
}

export function intFromForm(formData: FormData, key: string) {
  const value = Number.parseInt(String(formData.get(key) ?? "0"), 10);
  return Number.isFinite(value) ? value : 0;
}

export function floatFromForm(formData: FormData, key: string) {
  const value = Number.parseFloat(String(formData.get(key) ?? "0"));
  return Number.isFinite(value) ? value : 0;
}
