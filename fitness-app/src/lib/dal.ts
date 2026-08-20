import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { SESSION_COOKIE_NAME, hashSessionToken } from "@/lib/auth";

/**
 * The single place that turns "the session cookie" into "the signed-in user".
 * Never selects passwordHash - callers get a safe-to-render user object.
 * Memoized per request with React.cache so calling this from many
 * components/actions during one render doesn't hit the DB repeatedly.
 */
export const getCurrentUser = cache(async () => {
  const token = (await cookies()).get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;

  const session = await prisma.authSession.findUnique({
    where: { tokenHash: hashSessionToken(token) },
    select: {
      id: true,
      expiresAt: true,
      user: {
        select: { id: true, email: true, name: true, role: true, createdAt: true },
      },
    },
  });

  if (!session) return null;

  if (session.expiresAt < new Date()) {
    await prisma.authSession.delete({ where: { id: session.id } }).catch(() => {});
    return null;
  }

  return session.user;
});

export type CurrentUser = NonNullable<Awaited<ReturnType<typeof getCurrentUser>>>;

/** Signed-in user + their profile (null if onboarding hasn't been completed). */
export const getCurrentUserWithProfile = cache(async () => {
  const user = await getCurrentUser();
  if (!user) return null;
  const profile = await prisma.profile.findUnique({ where: { userId: user.id } });
  return { ...user, profile };
});

export async function requireUser(): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

export async function requireAdmin(): Promise<CurrentUser> {
  const user = await requireUser();
  if (user.role !== "ADMIN") redirect("/dashboard");
  return user;
}

/** Use on pages/actions that need a completed profile (most of the app). */
export async function requireProfile() {
  const data = await getCurrentUserWithProfile();
  if (!data) redirect("/login");
  if (!data.profile) redirect("/onboarding");
  return data as typeof data & { profile: NonNullable<typeof data.profile> };
}
