import { NextResponse } from "next/server";
import path from "path";
import { requireUser } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { readPhoto } from "@/lib/storage";

const CONTENT_TYPES: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
};

// Never a public URL: this route re-checks ownership on every request, so a
// guessed or shared /api/photos/<id> link is worthless without the owner's
// own session cookie (see ARCHITECTURE.md "Photo storage").
export async function GET(_request: Request, ctx: RouteContext<"/api/photos/[id]">) {
  const user = await requireUser();
  const { id } = await ctx.params;

  const photo = await prisma.progressPhoto.findFirst({ where: { id, userId: user.id } });
  if (!photo) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const buffer = await readPhoto(photo.storagePath).catch(() => null);
  if (!buffer) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const contentType = CONTENT_TYPES[path.extname(photo.storagePath).toLowerCase()] ?? "application/octet-stream";
  return new NextResponse(new Uint8Array(buffer), {
    headers: { "Content-Type": contentType, "Cache-Control": "private, max-age=31536000, immutable" },
  });
}
