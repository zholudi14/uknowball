// Stickers that cover tags and logos on an uploaded photo.
// Shared by the sticker editor (browser) and the upload route (server).
//
// Positions are fractions of the photo, so they mean the same thing on any
// screen size and on the server's resized copy:
//   x, y  -> centre of the sticker (0 = left/top edge, 1 = right/bottom edge)
//   w     -> width as a share of the photo's width
//   h     -> height as a share of the photo's height
//   rotation -> degrees, clockwise


export const STICKER_KINDS = ["bone", "blood", "blur"] as const;

export type StickerKind = (typeof STICKER_KINDS)[number];


export type Sticker = {
  id: string;
  kind: StickerKind;
  x: number;
  y: number;
  w: number;
  h: number;
  rotation: number;
};


// Limits, so the piece itself stays visible and playable.
export const MAX_STICKERS = 8;
export const MAX_STICKER_AREA = 0.15;   // one sticker: at most 15% of the photo
export const MAX_COVERED = 0.35;        // all stickers together: at most 35%
export const MIN_STICKER_SIDE = 0.03;   // smaller than this is invisible anyway


// The logo patches (public/images/stickers) are twice as wide as they are tall.
export const PATCH_RATIO = 2;


// Blur strength (Gaussian sigma) as a share of the photo's width.
// Strong enough that tag text can't be read.
export const BLUR_STRENGTH = 0.02;


export const STICKER_FILES: Record<Exclude<StickerKind, "blur">, string> = {
  bone: "/images/stickers/sticker_bone.png",
  blood: "/images/stickers/sticker_blood.png",
};


// Share of the photo a sticker covers (overlaps are counted twice,
// which errs on the safe side).
export function covered_area(stickers: Pick<Sticker, "w" | "h">[]): number {
  return stickers.reduce((sum, sticker) => sum + sticker.w * sticker.h, 0);
}


// Server side: checks stickers sent by the browser. null = not acceptable.
export function parse_stickers(value: unknown): Sticker[] | null {
  if (!Array.isArray(value) || value.length > MAX_STICKERS) {
    return null;
  }

  const between = (n: unknown, min: number, max: number): n is number =>
    typeof n === "number" && Number.isFinite(n) && n >= min && n <= max;

  const stickers: Sticker[] = [];


  for (const [i, item] of value.entries()) {
    if (typeof item !== "object" || item === null) {
      return null;
    }

    const { kind, x, y, w, h, rotation } = item as Record<string, unknown>;

    const valid =
      STICKER_KINDS.includes(kind as StickerKind) &&
      between(x, 0, 1) &&
      between(y, 0, 1) &&
      between(w, MIN_STICKER_SIDE * 0.9, 1) &&
      between(h, MIN_STICKER_SIDE * 0.9, 1) &&
      between(rotation, -180, 180);

    if (!valid || (w as number) * (h as number) > MAX_STICKER_AREA + 0.001) {
      return null;
    }

    stickers.push({
      id: String(i),
      kind: kind as StickerKind,
      x: x as number,
      y: y as number,
      w: w as number,
      h: h as number,
      rotation: rotation as number,
    });
  }


  return covered_area(stickers) <= MAX_COVERED + 0.001 ? stickers : null;
}
