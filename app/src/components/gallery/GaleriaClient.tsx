"use client";

import { useState } from "react";
import type { Dog } from "@/lib/types";
import DogCard from "@/components/dogs/DogCard";
import EmptyState from "@/components/ui/EmptyState";
import { useShuffledDogs } from "@/lib/useShuffledDogs";

const BATCH_SIZE = 12;

interface GaleriaClientProps {
  dogs: Dog[];
}

export default function GaleriaClient({ dogs: serverDogs }: GaleriaClientProps) {
  const { dogs, ready } = useShuffledDogs(serverDogs);
  const [visibleCount, setVisibleCount] = useState(BATCH_SIZE);

  const visibleDogs = dogs.slice(0, visibleCount);
  const remaining = dogs.length - visibleDogs.length;

  if (dogs.length === 0) {
    return <EmptyState icon="🐾" message="No hay perritos en esta categoría por ahora." />;
  }

  return (
    <>
      <div className={`grid grid-cols-1 md2:grid-cols-2 lg:grid-cols-3 gap-5 md2:gap-6 ${ready ? "" : "opacity-0"}`}>
        {visibleDogs.map((dog) => (
          <DogCard key={dog.id} dog={dog} />
        ))}
      </div>
      {remaining > 0 && (
        <div className="flex flex-col items-center gap-2 my-10">
          <button
            type="button"
            onClick={() => setVisibleCount((c) => c + BATCH_SIZE)}
            className="px-6 py-3 rounded-pill bg-teal text-white font-display font-extrabold hover:bg-teal-dark transition-colors cursor-pointer"
          >
            Cargar más perritos
          </button>
          <span className="text-text-muted text-sm font-bold">
            Mostrando {visibleDogs.length} de {dogs.length}
          </span>
        </div>
      )}
    </>
  );
}
