// Browser side: shrinks a picked photo before it's sent.
//
// - Phone photos are often 5-10 MB; Vercel only accepts 4.5 MB per request.
// - Drawing onto a canvas and saving again drops EXIF and GPS, so the
//   location never leaves the player's device. The server strips it again anyway.
// - createImageBitmap applies the EXIF rotation, so the photo stays upright.

const MAX_SIDE = 2000;
const QUALITY = 0.9;


export type ShrunkPhoto = {
  blob: Blob;
  width: number;
  height: number;
};


export async function shrink_photo(file: File): Promise<ShrunkPhoto> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });

  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);


  const canvas = document.createElement("canvas");

  canvas.width = width;
  canvas.height = height;

  const context = canvas.getContext("2d");

  if (!context) {
    throw new Error("canvas not supported");
  }

  context.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();


  const blob = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob(resolve, "image/jpeg", QUALITY);
  });

  if (!blob) {
    throw new Error("could not encode photo");
  }

  return { blob, width, height };
}
