import "server-only";
import { prisma } from "@/lib/prisma";

export function getActiveNutritionProgram(userId: string) {
  return prisma.nutritionProgram.findFirst({
    where: { userId, isActive: true },
    orderBy: { generatedAt: "desc" },
    include: { meals: true },
  });
}

export function getActiveWorkoutProgram(userId: string) {
  return prisma.workoutProgram.findFirst({
    where: { userId, isActive: true },
    orderBy: { generatedAt: "desc" },
    include: {
      days: {
        orderBy: { order: "asc" },
        include: { exercises: { orderBy: { order: "asc" }, include: { exercise: true } } },
      },
    },
  });
}
