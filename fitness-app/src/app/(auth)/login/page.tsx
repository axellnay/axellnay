"use client";

import { useActionState } from "react";
import Link from "next/link";
import { login } from "@/actions/auth";
import { Card, CardTitle } from "@/components/ui/card";
import { Field, Input } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/button";

export default function LoginPage() {
  const [state, action] = useActionState(login, undefined);

  return (
    <Card>
      <CardTitle>Connexion</CardTitle>
      <form action={action} className="mt-4 space-y-4">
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
        <Field label="Mot de passe" htmlFor="password" errors={state?.errors?.password}>
          <Input
            id="password"
            name="password"
            type="password"
            required
            autoComplete="current-password"
          />
        </Field>
        {state?.message && <p className="text-sm text-danger">{state.message}</p>}
        <SubmitButton pendingText="Connexion…">Se connecter</SubmitButton>
      </form>
      <p className="mt-4 text-center text-sm text-muted">
        Pas encore de compte ?{" "}
        <Link href="/signup" className="font-medium text-accent hover:underline">
          Créer un compte
        </Link>
      </p>
    </Card>
  );
}
