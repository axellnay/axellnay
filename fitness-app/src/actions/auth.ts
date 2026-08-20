"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { DUMMY_PASSWORD_HASH, hashPassword, verifyPassword } from "@/lib/auth";
import { createSession, destroySession } from "@/lib/session";
import {
  LoginSchema,
  SignupSchema,
  type LoginFormState,
  type SignupFormState,
} from "@/lib/validation/auth";

export async function signup(
  _prevState: SignupFormState,
  formData: FormData,
): Promise<SignupFormState> {
  const validated = SignupSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!validated.success) {
    return { errors: validated.error.flatten().fieldErrors };
  }

  const { name, email, password } = validated.data;

  const existing = await prisma.user.findUnique({
    where: { email },
    select: { id: true },
  });
  if (existing) {
    return { errors: { email: ["Un compte existe déjà avec cet email."] } };
  }

  const passwordHash = await hashPassword(password);
  // The very first account created on a deployment becomes the admin (see
  // ARCHITECTURE.md "Multi-account privacy") - everyone after is a normal user.
  const userCount = await prisma.user.count();

  const user = await prisma.user.create({
    data: { name, email, passwordHash, role: userCount === 0 ? "ADMIN" : "USER" },
    select: { id: true },
  });

  await createSession(user.id);
  redirect("/onboarding");
}

export async function login(
  _prevState: LoginFormState,
  formData: FormData,
): Promise<LoginFormState> {
  const validated = LoginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!validated.success) {
    return { errors: validated.error.flatten().fieldErrors };
  }

  const { email, password } = validated.data;

  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true, passwordHash: true },
  });

  const valid = await verifyPassword(password, user?.passwordHash ?? DUMMY_PASSWORD_HASH);
  if (!user || !valid) {
    return { message: "Email ou mot de passe incorrect." };
  }

  await createSession(user.id);

  const profile = await prisma.profile.findUnique({
    where: { userId: user.id },
    select: { id: true },
  });
  redirect(profile ? "/dashboard" : "/onboarding");
}

export async function logout() {
  await destroySession();
  redirect("/login");
}
