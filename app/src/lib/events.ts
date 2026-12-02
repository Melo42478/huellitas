// Server-side queries only.

import type { EventItem } from "./types";
import { createClient } from "./supabase/server";

export async function getEvents(): Promise<EventItem[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("events")
    .select("*")
    .order("event_date", { ascending: false })
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching events:", error);
    return [];
  }

  return (data || []) as EventItem[];
}
