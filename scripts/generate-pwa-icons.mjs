// Generates PWA icons from public/logo.png at build time (npm "prebuild").
//
// The logo is a wide wordmark ("Master. ENGLISH"); at icon size the full
// wordmark would be illegible, so the icons use the square green "M" mark
// at the left of the wordmark, centred on the app's white background.
// The mark's bounding box is detected from the alpha channel (first glyph)
// rather than hard-coded, so a same-layout logo swap keeps working.
//
// Output (public/icons/, gitignored — regenerated on every build):
//   icon-192.png, icon-512.png, icon-maskable-512.png, apple-touch-icon.png
//
// sharp ships as an optional dependency of Next.js (image optimisation),
// so it is present wherever `next build` runs. If it is ever missing we
// warn and exit 0: a missing icon must not fail the whole deploy.

import { mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const logoPath = path.join(root, "public", "logo.png");
const outDir = path.join(root, "public", "icons");
const BACKGROUND = { r: 255, g: 255, b: 255, alpha: 1 }; // app --background

let sharp;
try {
  sharp = (await import("sharp")).default;
} catch {
  console.warn(
    "[pwa-icons] sharp is not available; skipping icon generation. " +
      "The manifest will reference missing icons and install will not be offered."
  );
  process.exit(0);
}

/** Bounding box of the first glyph (the "M" mark) in the wordmark. */
async function firstGlyphBox() {
  const { data, info } = await sharp(logoPath)
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width, height, channels } = info;
  const alphaAt = (x, y) => data[(y * width + x) * channels + 3];

  let left = -1;
  let right = -1;
  for (let x = 0; x < width; x++) {
    let any = false;
    for (let y = 0; y < height; y++) {
      if (alphaAt(x, y) > 30) {
        any = true;
        break;
      }
    }
    if (any && left === -1) left = x;
    if (!any && left !== -1) {
      right = x - 1;
      break;
    }
  }
  if (left === -1) throw new Error("logo.png appears to be fully transparent");
  if (right === -1) right = width - 1;

  let top = height;
  let bottom = -1;
  for (let y = 0; y < height; y++) {
    for (let x = left; x <= right; x++) {
      if (alphaAt(x, y) > 30) {
        top = Math.min(top, y);
        bottom = Math.max(bottom, y);
        break;
      }
    }
  }
  return { left, top, width: right - left + 1, height: bottom - top + 1 };
}

const box = await firstGlyphBox();
const mark = await sharp(logoPath).extract(box).png().toBuffer();

async function writeIcon(file, size, markRatio) {
  const markSize = Math.round(size * markRatio);
  const resized = await sharp(mark)
    .resize(markSize, markSize, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer();
  const offset = Math.round((size - markSize) / 2);
  await sharp({
    create: { width: size, height: size, channels: 4, background: BACKGROUND },
  })
    .composite([{ input: resized, left: offset, top: offset }])
    .png()
    .toFile(path.join(outDir, file));
  console.log(`[pwa-icons] ${file} ${size}x${size}`);
}

await mkdir(outDir, { recursive: true });
// Regular icons: mark fills ~78% of the canvas.
// Maskable: mark kept inside the central safe zone (~56%, so its corners
// stay within the safe circle Android may crop to).
// Apple touch icon: opaque white background, as iOS composites transparency.
await writeIcon("icon-192.png", 192, 0.78);
await writeIcon("icon-512.png", 512, 0.78);
await writeIcon("icon-maskable-512.png", 512, 0.56);
await writeIcon("apple-touch-icon.png", 180, 0.78);
