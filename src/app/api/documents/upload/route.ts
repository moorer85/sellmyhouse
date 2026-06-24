import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { NextResponse } from "next/server";
import {
  allowedDocumentContentTypes,
  maxDocumentSize,
  validateDocumentFileName,
} from "@/lib/document-upload-rules";

export const runtime = "nodejs";

export async function POST(request: Request): Promise<NextResponse> {
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return NextResponse.json({ error: "Vercel Blob is not configured for this deployment." }, { status: 500 });
  }

  const body = (await request.json()) as HandleUploadBody;

  try {
    const jsonResponse = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname) => {
        validateDocumentFileName(pathname);

        return {
          allowedContentTypes: [...allowedDocumentContentTypes],
          maximumSizeInBytes: maxDocumentSize,
          addRandomSuffix: true,
          tokenPayload: "{}",
        };
      },
      onUploadCompleted: async () => {
        return;
      },
    });

    return NextResponse.json(jsonResponse);
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 400 });
  }
}
