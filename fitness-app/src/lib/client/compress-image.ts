/**
 * Resizes + re-encodes an image client-side before upload. Phone camera
 * photos routinely run 5-15MB, which comfortably exceeds serverless
 * platforms' request body limits (e.g. Vercel's 4.5MB) - compressing here
 * keeps uploads reliable regardless of host, and is also just good practice
 * for a photo-heavy feature (a progress photo doesn't need to be full
 * resolution to be useful for a visual comparison).
 *
 * Falls back to the original file if compression fails for any reason (e.g.
 * an unsupported format or a browser missing canvas/createImageBitmap) -
 * the server still validates size/type independently either way.
 */
export async function compressImageForUpload(
  file: File,
  { maxDimension = 1600, quality = 0.82 }: { maxDimension?: number; quality?: number } = {},
): Promise<File> {
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height));
    const width = Math.round(bitmap.width * scale);
    const height = Math.round(bitmap.height * scale);

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    ctx.drawImage(bitmap, 0, 0, width, height);

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", quality),
    );
    if (!blob) return file;

    const name = file.name.replace(/\.\w+$/, "") + ".jpg";
    return new File([blob], name, { type: "image/jpeg" });
  } catch {
    return file;
  }
}
