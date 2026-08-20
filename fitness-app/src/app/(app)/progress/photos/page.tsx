import { requireProfile } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { deleteProgressPhoto } from "@/actions/photos";
import { Card, CardTitle } from "@/components/ui/card";
import { DeleteButton } from "@/components/delete-button";
import { PHOTO_ANGLE_LABELS } from "@/lib/labels";
import { PhotoUploadForm } from "./photo-upload-form";
import { PhotoComparator } from "./photo-comparator";

export default async function PhotosPage() {
  const { id: userId } = await requireProfile();
  const photos = await prisma.progressPhoto.findMany({ where: { userId }, orderBy: { date: "desc" } });
  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Photos de progression</h1>
        <p className="text-muted">Privées : visibles uniquement par toi.</p>
      </div>

      <Card>
        <CardTitle>Ajouter une photo</CardTitle>
        <div className="mt-4">
          <PhotoUploadForm defaultDate={today} />
        </div>
      </Card>

      <Card>
        <CardTitle>Comparateur avant / après</CardTitle>
        <div className="mt-4">
          <PhotoComparator
            photos={photos.map((p) => ({ id: p.id, date: p.date.toISOString(), angle: p.angle }))}
          />
        </div>
      </Card>

      <div className="space-y-3">
        <h2 className="text-sm font-semibold text-foreground">Toutes les photos</h2>
        {photos.length === 0 && <p className="text-sm text-muted">Aucune photo pour le moment.</p>}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {photos.map((photo) => (
            <div key={photo.id} className="group relative overflow-hidden rounded-lg border border-card-border">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`/api/photos/${photo.id}`}
                alt={`Photo du ${photo.date.toLocaleDateString("fr-FR")}`}
                className="aspect-[3/4] w-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between bg-gradient-to-t from-black/70 to-transparent p-2">
                <div>
                  <p className="text-xs font-medium text-white">{photo.date.toLocaleDateString("fr-FR")}</p>
                  <p className="text-[11px] text-white/80">{PHOTO_ANGLE_LABELS[photo.angle]}</p>
                </div>
                <div className="rounded-full bg-black/40 p-1">
                  <DeleteButton
                    action={deleteProgressPhoto.bind(null, photo.id)}
                    confirmMessage="Supprimer cette photo ?"
                    label="Supprimer la photo"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
