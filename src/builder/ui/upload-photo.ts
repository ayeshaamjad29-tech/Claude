import type { DraftPhoto } from "../draft";

/*
 * Photos are shrunk in the browser before they are sent: a phone photo of
 * several megabytes becomes about one, which matters on mobile data.
 * Redrawing also drops the photo's metadata (such as its GPS location) before
 * it leaves the device. The server processes every upload again regardless.
 */

const LONGEST_EDGE = 2400;

export type UploadOutcome =
  { ok: true; photo: DraftPhoto } | { ok: false; error: string };

/** A JPEG no larger than 2400 pixels on its longest side, or the original if the browser can't read it. */
export async function shrinkPhoto(file: File): Promise<Blob> {
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
    const scale = Math.min(1, LONGEST_EDGE / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const context = canvas.getContext("2d");
    if (!context) return file;
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", 0.9),
    );
    return blob ?? file;
  } catch {
    // Some formats (such as HEIC in most browsers) can't be drawn; the server may still read them.
    return file;
  }
}

/** Send a photo to the builder, reporting progress from 0 to 1. */
export function uploadPhoto(
  editKey: string,
  photo: Blob,
  onProgress: (fraction: number) => void,
): Promise<UploadOutcome> {
  return new Promise((resolve) => {
    const form = new FormData();
    // A neutral name: the original file name can say more than the couple intends.
    form.append("photo", photo, "photo.jpg");
    const request = new XMLHttpRequest();
    request.open("POST", `/build/${editKey}/upload`);
    request.responseType = "json";
    request.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress(event.loaded / event.total);
    };
    request.onload = () => {
      const body = request.response as UploadOutcome | null;
      resolve(
        body && typeof body === "object" && "ok" in body
          ? body
          : { ok: false, error: "The photo couldn't be added. Try again." },
      );
    };
    request.onerror = () =>
      resolve({
        ok: false,
        error: "The upload didn't finish. Check your connection and try again.",
      });
    request.send(form);
  });
}
