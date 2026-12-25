import { readFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { readPublicStore } from "@/app/data";
import { readUploadedImage } from "@/lib/uploads";

// A JPEG of the product on a light card: chat apps show it reliably.
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = (await readPublicStore()).products.find((p) => p.id === id || encodeURIComponent(p.id) === id);
  if (!product) return new Response("Not found", { status: 404 });
  const { image } = product;
  if (!image.startsWith("/")) return Response.redirect(image);
  try {
    const source = image.startsWith("/api/uploads/")
      ? (await readUploadedImage(image.slice("/api/uploads/".length)))?.data
      : await readFile(path.join(process.cwd(), "public", path.normalize(image)));
    const photo = await sharp(source).resize(1040, 550, { fit: "inside" }).toBuffer();
    const card = await sharp({ create: { width: 1200, height: 630, channels: 3, background: "#f4f7fd" } })
      .composite([{ input: photo }])
      .jpeg({ quality: 82 })
      .toBuffer();
    return new Response(new Uint8Array(card), {
      headers: { "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=300" },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
