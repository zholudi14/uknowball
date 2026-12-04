// Turns an uploaded photo into the version we store (server only):
//
// 1. Turns it the right way up (phones save rotation as EXIF).
// 2. Shrinks it to fit inside 1200 x 1600 px.
// 3. Bakes in the player's stickers: blur patches first, then logo patches.
//    Only this covered version is stored, so the original never leaks.
// 4. Saves it as WebP. Sharp drops all metadata (EXIF, GPS, camera)
//    unless asked to keep it, so the stored file has none.
// 5. Also makes a "check" copy for the automatic check (vision.ts): the same
//    photo, but with the logo patches as plain colour blocks. The patches say
//    "uknowball", which would otherwise be found as text on every photo.
//    The check copy is never stored.

import { readFileSync } from "node:fs";
import path from "node:path";

import sharp, { type Metadata, type OverlayOptions } from "sharp";

import { BLUR_STRENGTH, STICKER_FILES, type Sticker } from "@/lib/uploads/stickers";
import { MIN_SIDE } from "@/lib/uploads/types";


const MAX_WIDTH = 1200;
const MAX_HEIGHT = 1600;

const ALLOWED_FORMATS = ["jpeg", "png", "webp", "avif"];


export type ProcessedPhoto = {
  data: Buffer;

  // JPEG for the automatic check, patches drawn plain. Not stored.
  check: Buffer;

  width: number;
  height: number;
};


export class PhotoError extends Error {
  code: "invalid" | "small";

  constructor(code: "invalid" | "small") {
    super(code);
    this.code = code;
  }
}


export async function process_photo(input: Buffer, stickers: Sticker[] = []): Promise<ProcessedPhoto> {
  let metadata: Metadata;

  try {
    metadata = await sharp(input).metadata();
  } catch {
    throw new PhotoError("invalid");
  }

  if (!metadata.format || !ALLOWED_FORMATS.includes(metadata.format)) {
    throw new PhotoError("invalid");
  }


  // Use the size after rotation (EXIF orientation 5-8 swaps width and height).
  const rotated = (metadata.orientation ?? 1) >= 5;
  const width = (rotated ? metadata.height : metadata.width) ?? 0;
  const height = (rotated ? metadata.width : metadata.height) ?? 0;

  if (Math.min(width, height) < MIN_SIDE) {
    throw new PhotoError("small");
  }


  // Upright and resized, kept lossless until the final save.
  const { data: base, info } = await sharp(input, { limitInputPixels: 50_000_000 })
    .rotate()
    .resize({ width: MAX_WIDTH, height: MAX_HEIGHT, fit: "inside", withoutEnlargement: true })
    .png({ compressionLevel: 0 })
    .toBuffer({ resolveWithObject: true });

  const size = { width: info.width, height: info.height };


  const layers: OverlayOptions[] = [];

  const blurs = stickers.filter((sticker) => sticker.kind === "blur");
  const patches = stickers.filter((sticker) => sticker.kind !== "blur");


  // Blur: blur the whole photo, keep only the parts under the blur stickers
  // ("dest-in" with a mask of white boxes), lay that over the photo.
  if (blurs.length > 0) {
    const sigma = Math.max(4, BLUR_STRENGTH * size.width);

    const mask = svg(size, blurs.map((sticker) => {
      const box = sticker_box(sticker, size);

      return `<rect x="${-box.w / 2}" y="${-box.h / 2}" width="${box.w}" height="${box.h}" fill="#fff" transform="${box.transform}"/>`;
    }));

    const blurred = await sharp(base)
      .blur(sigma)
      .composite([{ input: mask, blend: "dest-in" }])
      .png()
      .toBuffer();

    layers.push({ input: blurred });
  }


  // Logo patches: one SVG with the patch images placed, sized and rotated.
  // The check copy gets the same boxes as plain colour blocks.
  const patch_layer: OverlayOptions[] = [];
  const plain_layer: OverlayOptions[] = [];

  if (patches.length > 0) {
    patch_layer.push({
      input: svg(size, patches.map((sticker) => {
        const box = sticker_box(sticker, size);
        const href = `data:image/png;base64,${patch_image(sticker.kind as "bone" | "blood")}`;

        return `<image xlink:href="${href}" x="${-box.w / 2}" y="${-box.h / 2}" width="${box.w}" height="${box.h}" preserveAspectRatio="none" transform="${box.transform}"/>`;
      })),
    });

    plain_layer.push({
      input: svg(size, patches.map((sticker) => {
        const box = sticker_box(sticker, size);
        const fill = sticker.kind === "blood" ? "#380606" : "#f2e9e9";

        return `<rect x="${-box.w / 2}" y="${-box.h / 2}" width="${box.w}" height="${box.h}" fill="${fill}" transform="${box.transform}"/>`;
      })),
    });
  }


  const [data, check] = await Promise.all([
    sharp(base).composite([...layers, ...patch_layer]).webp({ quality: 82 }).toBuffer(),
    sharp(base).composite([...layers, ...plain_layer]).jpeg({ quality: 85 }).toBuffer(),
  ]);


  return { data, check, width: size.width, height: size.height };
}


type Size = { width: number; height: number };


// A sticker in pixels: its size and the transform that moves it to its
// centre and rotates it.
function sticker_box(sticker: Sticker, size: Size) {
  const cx = sticker.x * size.width;
  const cy = sticker.y * size.height;

  return {
    w: sticker.w * size.width,
    h: sticker.h * size.height,
    transform: `translate(${cx} ${cy}) rotate(${sticker.rotation})`,
  };
}


function svg(size: Size, shapes: string[]): Buffer {
  return Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${size.width}" height="${size.height}">${shapes.join("")}</svg>`,
  );
}


// The patch PNGs from public/images/stickers, read once per server instance
// (next.config.ts includes them in the upload route's bundle).
const patch_cache: Partial<Record<"bone" | "blood", string>> = {};

function patch_image(kind: "bone" | "blood"): string {
  patch_cache[kind] ??= readFileSync(path.join(process.cwd(), "public", STICKER_FILES[kind])).toString("base64");

  return patch_cache[kind];
}
