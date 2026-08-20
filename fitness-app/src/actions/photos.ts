"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/dal";
import { deletePhotoFile, savePhoto } from "@/lib/storage";
import {
  ALLOWED_PHOTO_TYPES,
  MAX_PHOTO_BYTES,
  ProgressPhotoSchema,
  type ProgressPhotoFormState,
} from "@/lib/validation/photo";

export async function uploadProgressPhoto(
  _prevState: ProgressPhotoFormState,
  formData: FormData,
): Promise<ProgressPhotoFormState> {
  const user = await requireUser();

  const file = formData.get("photo");
  if (!(file instanceof File) || file.size === 0) {
    return { errors: { photo: ["Choisis une photo."] } };
  }
  if (!ALLOWED_PHOTO_TYPES.includes(file.type)) {
    return { errors: { photo: ["Format non supporté (JPEG, PNG, WEBP ou GIF)."] } };
  }
  if (file.size > MAX_PHOTO_BYTES) {
    return { errors: { photo: ["Photo trop lourde (8 Mo maximum)."] } };
  }

  const validated = ProgressPhotoSchema.safeParse({
    date: formData.get("date"),
    angle: formData.get("angle"),
    note: formData.get("note"),
  });
  if (!validated.success) {
    return {
      errors: validated.error.flatten().fieldErrors as NonNullable<ProgressPhotoFormState>["errors"],
    };
  }

  const storagePath = await savePhoto(user.id, file);

  await prisma.progressPhoto.create({
    data: {
      userId: user.id,
      date: new Date(validated.data.date),
      angle: validated.data.angle,
      note: validated.data.note ?? null,
      storagePath,
    },
  });

  revalidatePath("/progress/photos");
  return undefined;
}

export async function deleteProgressPhoto(id: string) {
  const user = await requireUser();
  const photo = await prisma.progressPhoto.findFirst({ where: { id, userId: user.id } });
  if (!photo) return;

  await prisma.progressPhoto.delete({ where: { id: photo.id } });
  await deletePhotoFile(photo.storagePath);
  revalidatePath("/progress/photos");
}
