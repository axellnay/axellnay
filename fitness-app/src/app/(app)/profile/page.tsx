import { requireProfile } from "@/lib/dal";
import { logout } from "@/actions/auth";
import { Card, CardTitle } from "@/components/ui/card";
import { LinkButton, SubmitButton } from "@/components/ui/button";
import { DIET_LABELS, EQUIPMENT_LABELS, EXPERIENCE_LABELS, GOAL_LABELS, SEX_LABELS } from "@/lib/labels";

export default async function ProfilePage() {
  const user = await requireProfile();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-foreground">Mon compte</h1>

      <Card>
        <CardTitle>Compte</CardTitle>
        <dl className="mt-3 space-y-2 text-sm">
          <Row label="Nom" value={user.name} />
          <Row label="Email" value={user.email} />
          <Row label="Rôle" value={user.role === "ADMIN" ? "Administrateur" : "Utilisateur"} />
        </dl>
      </Card>

      <Card>
        <div className="flex items-center justify-between">
          <CardTitle>Profil fitness</CardTitle>
          <LinkButton href="/onboarding" variant="secondary">
            Modifier
          </LinkButton>
        </div>
        <dl className="mt-3 space-y-2 text-sm">
          <Row label="Âge" value={`${user.profile.age} ans`} />
          <Row label="Sexe" value={SEX_LABELS[user.profile.sex]} />
          <Row label="Taille" value={`${user.profile.heightCm} cm`} />
          <Row label="Poids actuel" value={`${user.profile.currentWeightKg} kg`} />
          <Row label="Objectif" value={GOAL_LABELS[user.profile.goal]} />
          <Row label="Expérience" value={EXPERIENCE_LABELS[user.profile.experienceLevel]} />
          <Row label="Matériel" value={EQUIPMENT_LABELS[user.profile.equipmentAccess]} />
          <Row label="Préférence alimentaire" value={DIET_LABELS[user.profile.dietaryPreference]} />
        </dl>
      </Card>

      <form action={logout}>
        <SubmitButton variant="secondary" pendingText="Déconnexion…">
          Se déconnecter
        </SubmitButton>
      </form>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between border-b border-card-border pb-2 last:border-0">
      <dt className="text-muted">{label}</dt>
      <dd className="font-medium text-foreground">{value}</dd>
    </div>
  );
}
