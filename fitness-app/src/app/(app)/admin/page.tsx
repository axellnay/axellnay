import { requireAdmin } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { adminAdjustMacros, adminRegenerateProgram } from "@/actions/admin";
import { Card } from "@/components/ui/card";
import { Field, Input } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/button";
import { GOAL_LABELS, SPLIT_TYPE_LABELS } from "@/lib/labels";

export default async function AdminPage() {
  await requireAdmin();

  const users = await prisma.user.findMany({
    orderBy: { createdAt: "asc" },
    include: {
      profile: true,
      nutritionPrograms: { where: { isActive: true }, take: 1 },
      workoutPrograms: { where: { isActive: true }, take: 1, include: { days: true } },
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Admin</h1>
        <p className="text-muted">
          Résumé des programmes générés pour chaque compte. Les séances, pesées, photos et journaux
          alimentaires restent privés et ne sont pas visibles ici.
        </p>
      </div>

      <div className="space-y-4">
        {users.map((u) => {
          const nutritionProgram = u.nutritionPrograms[0];
          const workoutProgram = u.workoutPrograms[0];

          return (
            <Card key={u.id}>
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="font-semibold text-foreground">{u.name}</p>
                  <p className="text-xs text-muted">
                    {u.email} · {u.role === "ADMIN" ? "Administrateur" : "Utilisateur"}
                  </p>
                </div>
                {u.profile && (
                  <form action={adminRegenerateProgram.bind(null, u.id)}>
                    <SubmitButton variant="secondary" pendingText="…">
                      Régénérer
                    </SubmitButton>
                  </form>
                )}
              </div>

              {!u.profile && <p className="mt-3 text-sm text-muted">Profil pas encore complété.</p>}

              {u.profile && (
                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <p className="text-xs font-medium uppercase text-muted">Objectif</p>
                    <p className="text-sm text-foreground">{GOAL_LABELS[u.profile.goal]}</p>
                  </div>
                  {workoutProgram && (
                    <div>
                      <p className="text-xs font-medium uppercase text-muted">Split</p>
                      <p className="text-sm text-foreground">
                        {SPLIT_TYPE_LABELS[workoutProgram.splitType]} · {workoutProgram.days.length} jours
                      </p>
                    </div>
                  )}
                </div>
              )}

              {nutritionProgram && (
                <form
                  action={adminAdjustMacros.bind(null, nutritionProgram.id)}
                  className="mt-4 border-t border-card-border pt-4"
                >
                  <p className="mb-2 text-xs font-medium uppercase text-muted">
                    Ajuster les objectifs nutrition
                  </p>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    <Field label="Kcal" htmlFor={`kcal-${u.id}`}>
                      <Input
                        id={`kcal-${u.id}`}
                        name="targetKcal"
                        type="number"
                        defaultValue={nutritionProgram.targetKcal}
                      />
                    </Field>
                    <Field label="Prot." htmlFor={`p-${u.id}`}>
                      <Input id={`p-${u.id}`} name="proteinG" type="number" defaultValue={nutritionProgram.proteinG} />
                    </Field>
                    <Field label="Lip." htmlFor={`f-${u.id}`}>
                      <Input id={`f-${u.id}`} name="fatG" type="number" defaultValue={nutritionProgram.fatG} />
                    </Field>
                    <Field label="Gluc." htmlFor={`c-${u.id}`}>
                      <Input id={`c-${u.id}`} name="carbG" type="number" defaultValue={nutritionProgram.carbG} />
                    </Field>
                  </div>
                  <SubmitButton variant="secondary" pendingText="Enregistrement…" className="mt-3">
                    Enregistrer
                  </SubmitButton>
                </form>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
}
