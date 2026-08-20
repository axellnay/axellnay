"use client";

import { useState } from "react";
import { Select } from "@/components/ui/field";
import { PHOTO_ANGLE_LABELS } from "@/lib/labels";

type Photo = { id: string; date: string; angle: string };

export function PhotoComparator({ photos }: { photos: Photo[] }) {
  const oldestFirst = [...photos].reverse();
  const [beforeId, setBeforeId] = useState(oldestFirst[0]?.id ?? "");
  const [afterId, setAfterId] = useState(photos[0]?.id ?? "");

  if (photos.length < 2) {
    return <p className="text-sm text-muted">Ajoute au moins deux photos pour comparer.</p>;
  }

  return (
    <div>
      <div className="grid grid-cols-2 gap-4">
        <Select value={beforeId} onChange={(e) => setBeforeId(e.target.value)} aria-label="Photo avant">
          {oldestFirst.map((p) => (
            <option key={p.id} value={p.id}>
              {formatOption(p)}
            </option>
          ))}
        </Select>
        <Select value={afterId} onChange={(e) => setAfterId(e.target.value)} aria-label="Photo après">
          {photos.map((p) => (
            <option key={p.id} value={p.id}>
              {formatOption(p)}
            </option>
          ))}
        </Select>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-4">
        <div>
          <p className="mb-1 text-center text-xs font-medium text-muted">Avant</p>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`/api/photos/${beforeId}`}
            alt="Photo avant"
            className="aspect-[3/4] w-full rounded-lg object-cover"
          />
        </div>
        <div>
          <p className="mb-1 text-center text-xs font-medium text-muted">Après</p>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`/api/photos/${afterId}`}
            alt="Photo après"
            className="aspect-[3/4] w-full rounded-lg object-cover"
          />
        </div>
      </div>
    </div>
  );
}

function formatOption(p: Photo) {
  const label = PHOTO_ANGLE_LABELS[p.angle as keyof typeof PHOTO_ANGLE_LABELS] ?? p.angle;
  return `${new Date(p.date).toLocaleDateString("fr-FR")} — ${label}`;
}
