import { createClient } from "@supabase/supabase-js";
import { isEmptyData } from "@/lib/storage";
import type { ClubData, CupData } from "@/lib/types";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
export const liveCupChannel = "pb-rutinan-live-cup";
export type LiveCupUpdate = { cup: CupData; version: string };

export const databaseEnabled = Boolean(url && key);
const client = databaseEnabled ? createClient(url!, key!) : null;

let lastRemoteVersion: string | null = null;
let saveQueue: Promise<void> = Promise.resolve();

export async function loadClubData(signal: AbortSignal): Promise<ClubData | null> {
  if (!client) return null;
  const { data, error } = await client
    .from("club_state")
    .select("data, updated_at")
    .eq("id", "default")
    .abortSignal(signal)
    .maybeSingle();
  signal.throwIfAborted();
  if (error) throw error;
  lastRemoteVersion = data?.updated_at ?? null;
  return data ? (data.data as ClubData) : null;
}

export async function loadLiveCup(signal: AbortSignal): Promise<LiveCupUpdate | null> {
  if (!client) return null;
  const { data, error } = await client
    .from("club_state")
    .select("cup:data->cup, updated_at")
    .eq("id", "default")
    .abortSignal(signal)
    .maybeSingle();
  signal.throwIfAborted();
  if (error) throw error;
  const cup = data?.cup;
  if (!cup || typeof cup !== "object" || !("teams" in cup) || !("matches" in cup) ||
    !Array.isArray(cup.teams) || !Array.isArray(cup.matches)) return null;
  return { cup: cup as unknown as CupData, version: data.updated_at };
}

async function persistClubData(value: ClubData, nextVersion: string): Promise<void> {
  if (!client) return;
  if (isEmptyData(value)) throw new Error("EMPTY_DATA_BLOCKED");
  if (!lastRemoteVersion) throw new Error("REMOTE_NOT_LOADED");

  const { data, error } = await client
    .from("club_state")
    .update({ data: value, updated_at: nextVersion })
    .eq("id", "default")
    .eq("updated_at", lastRemoteVersion)
    .select("updated_at")
    .maybeSingle();
  if (error) throw error;
  if (!data) throw new Error("REMOTE_DATA_CHANGED");
  lastRemoteVersion = data.updated_at;
}

export function saveClubData(value: ClubData, version: string): Promise<void> {
  const snapshot = structuredClone(value);
  const task = saveQueue
    .catch(() => undefined)
    .then(() => persistClubData(snapshot, version));
  saveQueue = task;
  return task;
}
