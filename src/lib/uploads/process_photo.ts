// Turns an uploaded photo into the version we store (server only):
//
// 1. Turns it the right way up (phones save rotation as EXIF).
// 2. Shrinks it to fit inside 1200 x 1600 px.
// 3. Saves it as WebP. Sharp drops all metadata (EXIF, GPS, camera)
//    unless asked to keep it, so the stored file has none.

import sharp, { type Metadata } from "sharp";

import { MIN_SIDE } from "@/lib/uploads/types";


const MAX_WIDTH = 1200;
const MAX_HEIGHT = 1600;

const ALLOWED_FORMATS = ["jpeg", "png", "webp", "avif"];


export type ProcessedPhoto = {
  data: Buffer;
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


export async function process_photo(input: Buffer): Promise<ProcessedPhoto> {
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


  const { data, info } = await sharp(input, { limitInputPixels: 50_000_000 })
    .rotate()
    .resize({ width: MAX_WIDTH, height: MAX_HEIGHT, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 82 })
    .toBuffer({ resolveWithObject: true });


  return { data, width: info.width, height: info.height };
}
