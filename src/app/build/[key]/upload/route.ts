import { NextResponse } from "next/server";
import { findDraftSite } from "@/builder/drafts";
import { MAX_UPLOAD_BYTES, saveUpload, type UploadResult } from "@/builder/media";

/**
 * Upload one photo to a draft: multipart form data with a `photo` file. The
 * photo is processed and kept, and its details are returned; the builder
 * then adds it to the draft, which saves it with the rest of the step.
 */
export async function POST(
  request: Request,
  { params }: RouteContext<"/build/[key]/upload">,
) {
  const fail = (status: number, error: string) =>
    NextResponse.json({ ok: false, status, error } satisfies UploadResult, { status });

  // Only the builder's own pages may upload.
  const origin = request.headers.get("origin");
  if (origin && new URL(origin).host !== request.headers.get("host")) {
    return fail(403, "Uploads are only accepted from the builder.");
  }
  if (Number(request.headers.get("content-length") ?? 0) > MAX_UPLOAD_BYTES) {
    return fail(413, "This photo is too large. Choose one under 25 MB.");
  }

  const { key } = await params;
  const siteId = findDraftSite(key);
  if (!siteId) {
    return fail(404, "This builder link no longer matches a website.");
  }

  let photo: FormDataEntryValue | null = null;
  try {
    photo = (await request.formData()).get("photo");
  } catch {
    // Handled below.
  }
  if (!(photo instanceof File) || photo.size === 0) {
    return fail(400, "Choose a photo to add.");
  }
  if (photo.size > MAX_UPLOAD_BYTES) {
    return fail(413, "This photo is too large. Choose one under 25 MB.");
  }

  const result = await saveUpload(siteId, new Uint8Array(await photo.arrayBuffer()));
  return NextResponse.json(result, { status: result.ok ? 201 : result.status });
}
