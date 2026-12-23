// Upload preparation: remove a plain backdrop, trim empty margins, shrink.
export function removeBackground(px: Uint8ClampedArray, w: number, h: number) {
  const edge: number[] = [];
  for (let x = 0; x < w; x++) edge.push(x, (h - 1) * w + x);
  for (let y = 0; y < h; y++) edge.push(y * w, y * w + w - 1);
  if (edge.filter((i) => px[i * 4 + 3] < 16).length > edge.length / 20) return false; // already transparent
  const bg = [0, 1, 2].map((c) => edge.map((i) => px[i * 4 + c]).sort((a, b) => a - b)[edge.length >> 1]);
  const diff = (i: number) => Math.max(...bg.map((v, c) => Math.abs(px[i * 4 + c] - v)));
  const limit = Math.min(...bg) >= 248 ? 6 : 22; // be gentle with white products
  const start = edge.filter((i) => diff(i) <= limit);
  if (start.length < edge.length * 0.9) return false; // busy photo: leave it alone
  const seen = new Uint8Array(w * h);
  const stack = [...start];
  for (const i of stack) seen[i] = 1;
  while (stack.length) {
    const i = stack.pop()!;
    px[i * 4 + 3] = 0;
    const x = i % w;
    for (const n of [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w])
      if (n >= 0 && n < w * h && !seen[n] && diff(n) <= limit) {
        seen[n] = 1;
        stack.push(n);
      }
  }
  return true;
}

export function contentBox(px: Uint8ClampedArray, w: number, h: number) {
  let l = w, t = h, r = -1, b = -1;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++)
      if (px[(y * w + x) * 4 + 3] > 8) {
        l = Math.min(l, x);
        r = Math.max(r, x);
        t = Math.min(t, y);
        b = y;
      }
  return r < 0 ? { x: 0, y: 0, w, h } : { x: l, y: t, w: r - l + 1, h: b - t + 1 };
}

export async function prepareImage(file: File, remove: boolean) {
  if (file.type === "image/gif") return { file, removed: false };
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const image = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const removed = remove && removeBackground(image.data, canvas.width, canvas.height);
  ctx.putImageData(image, 0, 0);
  const box = contentBox(image.data, canvas.width, canvas.height);
  const trimmed = box.w < canvas.width || box.h < canvas.height;
  const pad = trimmed ? Math.round(Math.max(box.w, box.h) * 0.03) : 0;
  const out = document.createElement("canvas");
  out.width = box.w + pad * 2;
  out.height = box.h + pad * 2;
  out.getContext("2d")!.drawImage(canvas, box.x, box.y, box.w, box.h, pad, pad, box.w, box.h);
  const blob = await new Promise<Blob | null>((done) => out.toBlob(done, "image/webp", 0.86));
  if (!blob) return { file, removed: false };
  return { file: new File([blob], "image", { type: blob.type }), removed };
}
