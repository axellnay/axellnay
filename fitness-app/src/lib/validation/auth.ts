import * as z from "zod";

export const SignupSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, { error: "Le nom doit contenir au moins 2 caractères." })
    .max(80, { error: "Le nom est trop long." }),
  email: z.email({ error: "Adresse email invalide." }).trim().toLowerCase(),
  password: z
    .string()
    .min(8, { error: "8 caractères minimum." })
    .max(200, { error: "Mot de passe trop long." })
    .regex(/[a-zA-Z]/, { error: "Doit contenir au moins une lettre." })
    .regex(/[0-9]/, { error: "Doit contenir au moins un chiffre." }),
});

export type SignupFormState =
  | {
      errors?: { name?: string[]; email?: string[]; password?: string[] };
      message?: string;
    }
  | undefined;

export const LoginSchema = z.object({
  email: z.email({ error: "Adresse email invalide." }).trim().toLowerCase(),
  password: z.string().min(1, { error: "Mot de passe requis." }),
});

export type LoginFormState =
  | {
      errors?: { email?: string[]; password?: string[] };
      message?: string;
    }
  | undefined;
