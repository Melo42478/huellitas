"use client";

import type { Dog } from "@/lib/types";
import DogCard from "@/components/dogs/DogCard";
import { useShuffledDogs } from "@/lib/useShuffledDogs";

// Muestra 3 perritos en adopción distintos en cada visita.
export default function FeaturedDogs({ dogs: serverDogs }: { dogs: Dog[] }) {
  const { dogs, ready } = useShuffledDogs(serverDogs);

  return (
    <div className={`grid grid-cols-1 md2:grid-cols-2 lg:grid-cols-3 gap-5 md2:gap-6 ${ready ? "" : "opacity-0"}`}>
      {dogs.slice(0, 3).map((dog) => (
        <DogCard key={dog.id} dog={dog} />
      ))}
    </div>
  );
}
