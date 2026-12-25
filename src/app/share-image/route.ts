import sharp from "sharp";
import { readStore } from "@/app/data";
import { readUploadedImage } from "@/lib/uploads";

export const dynamic = "force-dynamic";

// The owner's own preview picture, as a JPEG that chat apps accept.
export async function GET() {
  const { shareImage } = await readStore();
  const file = shareImage ? await readUploadedImage(shareImage.slice("/api/uploads/".length)) : null;
  if (!file) return new Response("Not found", { status: 404 });
  const jpeg = await sharp(file.data)
    .resize(1200, 630, { fit: "contain", background: "#ffffff" })
    .flatten({ background: "#ffffff" })
    .jpeg({ quality: 82 })
    .toBuffer();
  return new Response(new Uint8Array(jpeg), { headers: { "Content-Type": "image/jpeg" } });
}
