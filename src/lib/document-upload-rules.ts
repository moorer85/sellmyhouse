export const maxDocumentSize = 25 * 1024 * 1024;

export const allowedDocumentExtensions = [
  ".pdf",
  ".doc",
  ".docx",
  ".xls",
  ".xlsx",
  ".csv",
  ".txt",
  ".rtf",
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
] as const;

export const allowedDocumentContentTypes = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "text/csv",
  "text/plain",
  "application/rtf",
  "text/rtf",
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/octet-stream",
] as const;

const allowedExtensions = new Set<string>(allowedDocumentExtensions);

export function sanitizeDocumentFileName(name: string) {
  return name.replace(/[^\w.\- ]+/g, "").replace(/\s+/g, "-").slice(0, 120) || "document";
}

export function documentExtension(name: string) {
  const sanitizedName = sanitizeDocumentFileName(name);
  const dotIndex = sanitizedName.lastIndexOf(".");

  if (dotIndex < 0) return "";
  return sanitizedName.slice(dotIndex).toLowerCase();
}

export function hasAllowedDocumentExtension(name: string) {
  return allowedExtensions.has(documentExtension(name));
}

export function validateDocumentFileName(name: string) {
  if (!hasAllowedDocumentExtension(name)) {
    throw new Error("Unsupported document type. Upload a PDF, Office file, text file, CSV, or image.");
  }
}

export function validateDocumentSize(size: number) {
  if (size > maxDocumentSize) {
    throw new Error("Document uploads must be 25 MB or smaller.");
  }
}
