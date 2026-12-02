// Server-side queries only. For helpers (pct, money, etc.), use lib/helpers.ts

import { Dog } from "./types";
import { createClient } from "./supabase/server";

export async function getDogs(filter?: string) {
  const supabase = await createClient();

  const query = supabase
    .from("dogs")
    .select("*")
    .order("created_at", { ascending: false });

  const filteredQuery = filter && filter !== "todos" ? query.eq("estado", filter) : query;

  const { data, error } = await filteredQuery;

  if (error) {
    console.error("Error fetching dogs:", error);
    return [];
  }

  // En adopción primero, en tratamiento después y adoptados al final;
  // dentro de cada grupo, del más reciente al más antiguo.
  const rank: Record<string, number> = { adopcion: 0, tratamiento: 1, adoptado: 2 };
  return ((data || []) as Dog[]).sort(
    (a, b) =>
      (rank[a.estado] ?? 1) - (rank[b.estado] ?? 1) ||
      b.created_at.localeCompare(a.created_at)
  );
}

export async function getDogById(id: string) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("dogs")
    .select("*")
    .eq("id", id)
    .single();

  if (error) {
    console.error("Error fetching dog:", error);
    return null;
  }

  return data as Dog;
}
