"use client";

import { useActionState } from "react";
import Link from "next/link";
import { signup } from "@/actions/auth";
import { Card, CardTitle } from "@/components/ui/card";
import { Field, Input } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/button";

export default function SignupPage() {
  const [state, action] = useActionState(signup, undefined);

  return (
    <Card>
      <CardTitle>Créer un compte</CardTitle>
      <form action={action} className="mt-4 space-y-4">
        <Field label="Nom" htmlFor="name" errors={state?.errors?.name}>
          <Input id="name" name="name" placeholder="Axel" required autoComplete="name" />
        </Field>
        <Field label="Email" htmlFor="email" errors={state?.errors?.email}>
          <Input
            id="email"
            name="email"
            type="email"
            placeholder="toi@exemple.com"
            required
            autoComplete="email"
          />
        </Field>
        <Field
          label="Mot de passe"
          htmlFor="password"
          errors={state?.errors?.password}
          hint="8 caractères minimum, avec au moins une lettre et un chiffre."
        >
          <Input
            id="password"
            name="password"
            type="password"
            required
            autoComplete="new-password"
          />
        </Field>
        {state?.message && <p className="text-sm text-danger">{state.message}</p>}
        <SubmitButton pendingText="Création…">Créer mon compte</SubmitButton>
      </form>
      <p className="mt-4 text-center text-sm text-muted">
        Déjà un compte ?{" "}
        <Link href="/login" className="font-medium text-accent hover:underline">
          Se connecter
        </Link>
      </p>
    </Card>
  );
}
