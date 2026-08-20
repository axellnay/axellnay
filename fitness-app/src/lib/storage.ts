import "server-only";
import { mkdir, readFile, unlink, writeFile } from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";
import { del, get, put } from "@vercel/blob";

const UPLOADS_DIR = process.env.UPLOADS_DIR ?? "./uploads";
const ALLOWED_EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp", ".gif"];

// Serverless deployments (Vercel, ...) have an ephemeral filesystem, so local
// disk storage only works for local development. Vercel Blob is used instead
// whenever it's configured (BLOB_READ_WRITE_TOKEN is set automatically when a
// Blob store is linked to the project) - same storagePath-based interface
// either way, so callers (actions/photos.ts, the /api/photos/[id] route)
// never need to know which backend is active.
const useBlobStorage = Boolean(process.env.BLOB_READ_WRITE_TOKEN);

function safeExtension(filename: string) {
  const ext = path.extname(filename).toLowerCase();
  return ALLOWED_EXTENSIONS.includes(ext) ? ext : ".jpg";
}

/**
 * Saves an uploaded photo and returns the storagePath to persist on
 * ProgressPhoto. The filename is always server-generated (never derived from
 * the client-supplied name beyond its extension), so there's no
 * path-traversal surface here or in readPhoto/deletePhotoFile, which only
 * ever receive a storagePath we wrote ourselves.
 */
export async function savePhoto(userId: string, file: File): Promise<string> {
  const filename = `${randomUUID()}${safeExtension(file.name)}`;

  if (useBlobStorage) {
    // access: 'private' - the blob requires our BLOB_READ_WRITE_TOKEN to
    // read, same privacy guarantee as local disk (see ARCHITECTURE.md
    // "Photo storage"): the raw blob URL is never sent to the client.
    const blob = await put(`${userId}/${filename}`, file, {
      access: "private",
      addRandomSuffix: true,
    });
    return blob.pathname;
  }

  const dir = path.join(/* turbopackIgnore: true */ UPLOADS_DIR, userId);
  await mkdir(dir, { recursive: true });
  const buffer = Buffer.from(await file.arrayBuffer());
  await writeFile(path.join(dir, filename), buffer);
  return path.join(userId, filename);
}

export async function readPhoto(storagePath: string): Promise<Buffer> {
  if (useBlobStorage) {
    const result = await get(storagePath, { access: "private" });
    if (!result?.stream) throw new Error("Photo not found in blob storage.");
    return Buffer.from(await new Response(result.stream).arrayBuffer());
  }
  return readFile(path.join(/* turbopackIgnore: true */ UPLOADS_DIR, storagePath));
}

export async function deletePhotoFile(storagePath: string): Promise<void> {
  if (useBlobStorage) {
    await del(storagePath).catch(() => {});
    return;
  }
  await unlink(path.join(/* turbopackIgnore: true */ UPLOADS_DIR, storagePath)).catch(() => {});
}
