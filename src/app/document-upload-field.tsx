"use client";

import { upload } from "@vercel/blob/client";
import { Upload } from "lucide-react";
import { useEffect, useRef, useState, type ChangeEvent } from "react";
import {
  allowedDocumentExtensions,
  hasAllowedDocumentExtension,
  maxDocumentSize,
  sanitizeDocumentFileName,
} from "@/lib/document-upload-rules";
import { formatFileSize } from "@/lib/format";

const accept = allowedDocumentExtensions.join(",");

type UploadedBlob = {
  url: string;
  fileName: string;
  mimeType: string;
  fileSize: number;
};

function labelClass() {
  return "grid gap-1.5 text-xs font-semibold uppercase tracking-wide text-zinc-500";
}

export function DocumentUploadField({ label }: { label: string }) {
  const rootRef = useRef<HTMLLabelElement>(null);
  const [uploadedBlob, setUploadedBlob] = useState<UploadedBlob | null>(null);
  const [status, setStatus] = useState<"idle" | "uploading" | "uploaded" | "error">("idle");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const form = rootRef.current?.closest("form");
    if (!form) return;

    function handleSubmit(event: SubmitEvent) {
      if (status === "uploading") {
        event.preventDefault();
        setMessage("Wait for the document upload to finish before saving.");
      }

      if (status === "error") {
        event.preventDefault();
      }
    }

    form.addEventListener("submit", handleSubmit);
    return () => form.removeEventListener("submit", handleSubmit);
  }, [status]);

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    setUploadedBlob(null);
    setMessage("");

    if (!file) {
      setStatus("idle");
      return;
    }

    if (!hasAllowedDocumentExtension(file.name)) {
      setStatus("error");
      setMessage("Unsupported document type. Upload a PDF, Office file, text file, CSV, or image.");
      return;
    }

    if (file.size > maxDocumentSize) {
      setStatus("error");
      setMessage("Document uploads must be 25 MB or smaller.");
      return;
    }

    setStatus("uploading");
    setMessage(`Uploading ${file.name}...`);

    try {
      const safeName = sanitizeDocumentFileName(file.name);
      const blob = await upload(`documents/${safeName}`, file, {
        access: "private",
        handleUploadUrl: "/api/documents/upload",
      });

      setUploadedBlob({
        url: blob.url,
        fileName: file.name,
        mimeType: file.type || "application/octet-stream",
        fileSize: file.size,
      });
      setStatus("uploaded");
      setMessage(`Ready to save ${file.name} (${formatFileSize(file.size)}).`);
    } catch (error) {
      setStatus("error");
      setMessage((error as Error).message || "Upload failed. Try again.");
    }
  }

  return (
    <label ref={rootRef} className={labelClass()}>
      {label}
      <span className="flex min-h-10 w-full items-center gap-2 rounded-md border border-dashed border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-600 transition focus-within:border-emerald-700 focus-within:ring-2 focus-within:ring-emerald-100">
        <Upload size={16} aria-hidden="true" />
        <input
          className="w-full text-sm file:mr-3 file:rounded-md file:border-0 file:bg-emerald-800 file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-white disabled:opacity-60"
          type="file"
          accept={accept}
          disabled={status === "uploading"}
          onChange={handleFileChange}
        />
      </span>
      <input type="hidden" name="blobUrl" value={uploadedBlob?.url ?? ""} />
      <input type="hidden" name="blobFileName" value={uploadedBlob?.fileName ?? ""} />
      <input type="hidden" name="blobMimeType" value={uploadedBlob?.mimeType ?? ""} />
      <input type="hidden" name="blobFileSize" value={uploadedBlob?.fileSize ?? 0} />
      {message && (
        <span className={status === "error" ? "normal-case text-red-700" : "normal-case text-zinc-500"}>
          {message}
        </span>
      )}
    </label>
  );
}
