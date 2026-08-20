import { getCurrentUserWithProfile, requireUser } from "@/lib/dal";
import { OnboardingForm } from "./onboarding-form";

export default async function OnboardingPage() {
  await requireUser();
  const data = await getCurrentUserWithProfile();

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-10 sm:px-6">
      <span className="text-lg font-bold text-accent">FitTrack</span>
      <h1 className="mt-2 text-2xl font-bold text-foreground">
        {data?.profile ? "Mets à jour ton profil" : "Crée ton profil"}
      </h1>
      <p className="mt-1 text-muted">
        {data?.profile
          ? "Modifie tes informations pour régénérer ton programme nutrition et sport."
          : "Quelques informations pour générer ton programme nutrition et sport personnalisé."}
      </p>
      <OnboardingForm existingProfile={data?.profile ?? null} />
    </div>
  );
}
