import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { requireProfile } from "@/lib/dal";
import { Card, CardTitle } from "@/components/ui/card";
import { MealScanForm } from "./meal-scan-form";

export default async function MealScanPage() {
  await requireProfile();

  return (
    <div className="space-y-6">
      <div>
        <Link href="/nutrition" className="inline-flex items-center gap-1 text-sm text-muted hover:text-foreground">
          <ArrowLeft size={16} /> Retour à l&apos;alimentation
        </Link>
        <h1 className="mt-2 text-2xl font-bold text-foreground">Scanner un repas</h1>
        <p className="text-muted">
          Prends une photo de ton repas, l&apos;IA estime les aliments et les calories. Tu peux
          corriger le résultat avant de l&apos;enregistrer.
        </p>
      </div>

      <Card>
        <CardTitle>Photo</CardTitle>
        <div className="mt-4">
          <MealScanForm />
        </div>
      </Card>
    </div>
  );
}
