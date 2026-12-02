"use client";

import { useEffect, useState } from "react";
import type { Dog } from "./types";

function shuffle<T>(items: T[]): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Mezcla en cada visita a los perritos en adopción y deja el resto en su orden.
// Se hace en el navegador para que la página siga siendo cacheable en el servidor.
// Hasta que se mezcla (`ready`), se usa el orden del servidor para evitar errores de hidratación.
export function useShuffledDogs(dogs: Dog[]) {
  const [state, setState] = useState<{ source: Dog[]; list: Dog[] } | null>(null);

  useEffect(() => {
    const t = setTimeout(() => {
      const adoption = shuffle(dogs.filter((d) => d.estado === "adopcion"));
      const rest = dogs.filter((d) => d.estado !== "adopcion");
      setState({ source: dogs, list: [...adoption, ...rest] });
    }, 0);
    return () => clearTimeout(t);
  }, [dogs]);

  const ready = state !== null && state.source === dogs;
  return { dogs: ready ? state.list : dogs, ready };
}
