import { connection } from "next/server";
import { readMedia } from "@/builder/media";

/**
 * Photos uploaded in the builder. Addresses are random and a photo never
 * changes once uploaded (a replacement gets a new address), so browsers and
 * the image optimiser may keep them for good. Unpublished photos are kept
 * out of search engines.
 */
export async function GET(
  _request: Request,
  { params }: RouteContext<"/media/[site]/[file]">,
) {
  await connection();
  const { site, file } = await params;
  const data = file.endsWith(".jpg") ? await readMedia(site, file.slice(0, -4)) : null;
  if (!data) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(data), {
    headers: {
      "Content-Type": "image/jpeg",
      "Content-Length": String(data.length),
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
      "X-Robots-Tag": "noindex",
    },
  });
}
