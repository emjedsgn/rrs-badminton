import { createClient } from "@supabase/supabase-js";
import { isEmptyData } from "@/lib/storage";
import type { ClubData, CupData } from "@/lib/types";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
export const liveCupChannel = "pb-rutinan-live-cup";
export type LiveCupUpdate = { cup: CupData; version: string };

export const databaseEnabled = Boolean(url && key);
const client = databaseEnabled ? createClient(url!, key!) : null;

type ClubSnapshot = { data: ClubData; version: string };
type CupChange = (cup: CupData) => CupData;
let remoteSnapshot: ClubSnapshot | null = null;
let saveQueue: Promise<unknown> = Promise.resolve();

async function readClubSnapshot(signal: AbortSignal): Promise<ClubSnapshot | null> {
  if (!client) return null;
  const { data, error } = await client
    .from("club_state")
    .select("data, updated_at")
    .eq("id", "default")
    .abortSignal(signal)
    .maybeSingle();
  signal.throwIfAborted();
  if (error) throw error;
  return data ? { data: data.data as ClubData, version: data.updated_at } : null;
}

export async function loadClubData(signal: AbortSignal): Promise<ClubData | null> {
  remoteSnapshot = await readClubSnapshot(signal);
  return remoteSnapshot?.data ?? null;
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

export function subscribeToLiveCup(onChange: () => void) {
  if (!client) return () => {};
  const channel = client.channel("cup-live-revision")
    .on("postgres_changes", { event: "UPDATE", schema: "public", table: "cup_live_revision", filter: "id=eq.default" }, onChange)
    .subscribe((status) => { if (status === "SUBSCRIBED") onChange(); });
  return () => { void client.removeChannel(channel); };
}

async function updateClubData(change: (data: ClubData) => ClubData): Promise<ClubSnapshot> {
  if (!client) throw new Error("DATABASE_DISABLED");
  for (let attempt = 0; attempt < 8; attempt++) {
    const signal = AbortSignal.timeout(8000);
    const before = remoteSnapshot ?? await readClubSnapshot(signal);
    if (!before) throw new Error("REMOTE_NOT_LOADED");
    const updated = change(before.data);
    if (updated === before.data) return before;
    if (isEmptyData(updated)) throw new Error("EMPTY_DATA_BLOCKED");
    const version = new Date(Math.max(Date.now(), Date.parse(before.version) + 1)).toISOString();
    const { data, error } = await client
      .from("club_state")
      .update({ data: updated, updated_at: version })
      .eq("id", "default")
      .eq("updated_at", before.version)
      .select("updated_at")
      .abortSignal(signal)
      .maybeSingle();
    if (error) throw error;
    if (data) {
      remoteSnapshot = { data: updated, version: data.updated_at };
      return remoteSnapshot;
    }
    // A different device wrote first. Apply the same operation to its committed state.
    remoteSnapshot = null;
  }
  throw new Error("REMOTE_DATA_CHANGED");
}

function queueSave(change: (data: ClubData) => ClubData) {
  const task = saveQueue.catch(() => undefined).then(() => updateClubData(change));
  saveQueue = task;
  return task;
}

function sortedJson(value: unknown) {
  return JSON.stringify(value, (_, item: unknown) =>
    item !== null && typeof item === "object" && !Array.isArray(item)
      ? Object.fromEntries(Object.entries(item).sort(([left], [right]) => left.localeCompare(right)))
      : item,
  );
}

export function saveClubData(previous: ClubData, next: ClubData) {
  const keys = (Object.keys(next) as (keyof ClubData)[]).filter((key) => previous[key] !== next[key]);
  return queueSave((latest) => {
    if (keys.some((key) => sortedJson(previous[key]) !== sortedJson(latest[key]))) {
      throw new Error("REMOTE_DATA_CHANGED");
    }
    return { ...latest, ...Object.fromEntries(keys.map((key) => [key, next[key]])) };
  });
}

export async function saveCupChange(change: CupChange): Promise<LiveCupUpdate> {
  const saved = await queueSave((latest) => {
    if (!latest.cup) throw new Error("CUP_NOT_FOUND");
    const cup = change(latest.cup);
    return cup === latest.cup ? latest : { ...latest, cup };
  });
  return { cup: saved.data.cup!, version: saved.version };
}
