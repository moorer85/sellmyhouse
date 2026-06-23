import { randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";

const documentUploadUrlBase = "/uploads/documents";
const documentUploadDir = path.join(process.cwd(), "public", "uploads", "documents");
const maxDocumentSize = 25 * 1024 * 1024;
const allowedExtensions = new Set([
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
]);

export type StoredDocumentFile = {
  fileRef: string;
  fileName: string;
  mimeType: string;
  fileSize: number;
};

function sanitizeFileName(name: string) {
  return name.replace(/[^\w.\- ]+/g, "").replace(/\s+/g, "-").slice(0, 120) || "document";
}

export async function storeDocumentUpload(value: FormDataEntryValue | null): Promise<StoredDocumentFile | null> {
  if (!(value instanceof File) || value.size === 0) return null;

  if (value.size > maxDocumentSize) {
    throw new Error("Document uploads must be 25 MB or smaller.");
  }

  const originalName = sanitizeFileName(value.name);
  const extension = path.extname(originalName).toLowerCase();

  if (!allowedExtensions.has(extension)) {
    throw new Error("Unsupported document type. Upload a PDF, Office file, text file, CSV, or image.");
  }

  await mkdir(documentUploadDir, { recursive: true });

  const storedName = `${randomUUID()}-${originalName}`;
  const storedPath = path.join(documentUploadDir, storedName);
  const bytes = Buffer.from(await value.arrayBuffer());

  await writeFile(storedPath, bytes);

  return {
    fileRef: `${documentUploadUrlBase}/${storedName}`,
    fileName: value.name,
    mimeType: value.type || "application/octet-stream",
    fileSize: value.size,
  };
}

export async function deleteStoredDocument(fileRef: string | null | undefined) {
  if (!fileRef?.startsWith(`${documentUploadUrlBase}/`)) return;

  const fileName = path.basename(fileRef);
  const filePath = path.join(documentUploadDir, fileName);

  if (!filePath.startsWith(documentUploadDir)) return;

  try {
    await unlink(filePath);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") {
      throw error;
    }
  }
}
