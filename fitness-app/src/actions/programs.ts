"use server";

import { revalidatePath } from "next/cache";
import { requireProfile } from "@/lib/dal";
import { regenerateProgramsForUser } from "@/lib/generator";

/** Re-runs the generator against the user's current profile without editing it. */
export async function regenerateProgram() {
  const { id: userId, profile } = await requireProfile();
  await regenerateProgramsForUser(userId, profile);
  revalidatePath("/programs");
  revalidatePath("/dashboard");
}
