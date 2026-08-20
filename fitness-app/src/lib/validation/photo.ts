import * as z from "zod";
import { PhotoAngle } from "@/generated/prisma/client";

export const ProgressPhotoSchema = z.object({
  date: z.string().min(1, { error: "Date requise." }),
  angle: z.enum(PhotoAngle),
  note: z
    .string()
    .trim()
    .max(300, { error: "300 caractères maximum." })
    .optional()
    .transform((v) => v || undefined),
});

export type ProgressPhotoFormState =
  | { errors?: Partial<Record<"photo" | "date" | "angle" | "note", string[]>> }
  | undefined;

export const MAX_PHOTO_BYTES = 8 * 1024 * 1024;
export const ALLOWED_PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
