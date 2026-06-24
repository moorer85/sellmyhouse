import { del } from "@vercel/blob";
import { validateDocumentFileName, validateDocumentSize } from "@/lib/document-upload-rules";

export type StoredDocumentFile = {
  fileRef: string;
  fileName: string;
  mimeType: string;
  fileSize: number;
};

export function storedDocumentFromForm(formData: FormData): StoredDocumentFile | null {
  const fileRef = String(formData.get("blobUrl") ?? "").trim();
  if (!fileRef) return null;

  const fileName = String(formData.get("blobFileName") ?? "").trim();
  const mimeType = String(formData.get("blobMimeType") ?? "").trim() || "application/octet-stream";
  const fileSize = Number.parseInt(String(formData.get("blobFileSize") ?? "0"), 10);

  validateDocumentFileName(fileName);
  validateDocumentSize(Number.isFinite(fileSize) ? fileSize : 0);

  if (!isBlobDocumentRef(fileRef)) {
    throw new Error("Uploaded document storage URL is invalid.");
  }

  return {
    fileRef,
    fileName,
    mimeType,
    fileSize,
  };
}

export function isBlobDocumentRef(fileRef: string | null | undefined): fileRef is string {
  if (!fileRef) return false;

  try {
    const url = new URL(fileRef);
    return url.protocol === "https:" && url.hostname.endsWith(".blob.vercel-storage.com");
  } catch {
    return false;
  }
}

export async function deleteStoredDocument(fileRef: string | null | undefined) {
  if (!isBlobDocumentRef(fileRef)) return;
  await del(fileRef);
}
