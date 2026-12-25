import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";

const MAX_BYTES = 5 * 1024 * 1024;

const mimeExtensions: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "image/avif": ".avif",
};

const extensionTypes: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".avif": "image/avif",
};

export function uploadDir() {
  return path.resolve(process.env.DATA_DIR || ".pgdata", "uploads");
}

export async function saveUploadedImage(file: File) {
  const ext = mimeExtensions[file.type];
  if (!ext) {
    return { ok: false as const, message: "Use a JPG, PNG, WebP, GIF or AVIF image." };
  }
  if (file.size <= 0) {
    return { ok: false as const, message: "The selected image is empty." };
  }
  if (file.size > MAX_BYTES) {
    return { ok: false as const, message: "Images must be 5 MB or smaller." };
  }
  const dir = uploadDir();
  await mkdir(dir, { recursive: true });
  const name = `${randomUUID()}${ext}`;
  const bytes = Buffer.from(await file.arrayBuffer());
  await writeFile(path.join(dir, name), bytes);
  return { ok: true as const, url: `/api/uploads/${name}` };
}

export async function readUploadedImage(name: string) {
  if (!/^[a-zA-Z0-9._-]+$/.test(name)) return null;
  const ext = path.extname(name).toLowerCase();
  const type = extensionTypes[ext];
  if (!type) return null;
  try {
    const data = await readFile(path.join(uploadDir(), name));
    return { data, type };
  } catch {
    return null;
  }
}

// Deletes an uploaded photo once no product uses it.
export async function removeUnused(url: string | undefined, products: { image: string }[]) {
  if (!url?.startsWith("/api/uploads/") || products.some((p) => p.image === url)) return;
  await unlink(path.join(uploadDir(), path.basename(url))).catch(() => {});
}
