import { get } from "@vercel/blob";
import { NextResponse } from "next/server";
import { getPrisma } from "@/lib/prisma";
import { isBlobDocumentRef } from "@/lib/uploads";

export const runtime = "nodejs";

function contentDisposition(fileName: string) {
  const fallback = fileName.replace(/[^\w.\- ]+/g, "_") || "document";
  const encoded = encodeURIComponent(fileName).replace(/['()]/g, escape).replace(/\*/g, "%2A");
  return `attachment; filename="${fallback}"; filename*=UTF-8''${encoded}`;
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const documentId = Number.parseInt(url.searchParams.get("id") ?? "", 10);

  if (!Number.isFinite(documentId)) {
    return NextResponse.json({ error: "Invalid document id." }, { status: 400 });
  }

  const document = await getPrisma().document.findUnique({
    where: { id: documentId },
  });

  if (!document || !isBlobDocumentRef(document.fileRef)) {
    return NextResponse.json({ error: "Document not found." }, { status: 404 });
  }

  const blob = await get(document.fileRef, { access: "private" });

  if (!blob?.stream) {
    return NextResponse.json({ error: "Document file not found." }, { status: 404 });
  }

  const headers = new Headers();
  headers.set("content-type", document.mimeType || "application/octet-stream");
  headers.set("content-disposition", contentDisposition(document.fileName || `${document.name}.download`));

  if (document.fileSize > 0) {
    headers.set("content-length", document.fileSize.toString());
  }

  return new Response(blob.stream, { headers });
}
