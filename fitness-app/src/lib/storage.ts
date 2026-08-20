import "server-only";
import { mkdir, readFile, unlink, writeFile } from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";

const UPLOADS_DIR = process.env.UPLOADS_DIR ?? "./uploads";
const ALLOWED_EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp", ".gif"];

function safeExtension(filename: string) {
  const ext = path.extname(filename).toLowerCase();
  return ALLOWED_EXTENSIONS.includes(ext) ? ext : ".jpg";
}

/**
 * Saves an uploaded photo under UPLOADS_DIR/<userId>/<uuid>.<ext> and returns
 * the relative storagePath to persist on ProgressPhoto. The filename is
 * always server-generated (never derived from the client-supplied name
 * beyond its extension), so there's no path-traversal surface here or in
 * readPhoto/deletePhotoFile, which only ever receive a storagePath we wrote.
 */
export async function savePhoto(userId: string, file: File): Promise<string> {
  const dir = path.join(/* turbopackIgnore: true */ UPLOADS_DIR, userId);
  await mkdir(dir, { recursive: true });
  const filename = `${randomUUID()}${safeExtension(file.name)}`;
  const buffer = Buffer.from(await file.arrayBuffer());
  await writeFile(path.join(dir, filename), buffer);
  return path.join(userId, filename);
}

export function readPhoto(storagePath: string): Promise<Buffer> {
  return readFile(path.join(/* turbopackIgnore: true */ UPLOADS_DIR, storagePath));
}

export async function deletePhotoFile(storagePath: string): Promise<void> {
  await unlink(path.join(/* turbopackIgnore: true */ UPLOADS_DIR, storagePath)).catch(() => {});
}
