"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { CupGame } from "@/components/features/cup/cup-game";
import { useClubPage } from "@/components/site/club-page-context";
import { databaseEnabled, liveCupChannel, loadLiveCup, subscribeToLiveCup, type LiveCupUpdate } from "@/lib/database";
import { loadData } from "@/lib/storage";
import type { CupData } from "@/lib/types";

export default function CupGamePage() {
  const { matchId } = useParams<{ matchId: string }>();
  const props = useClubPage("cup");
  const [liveCup, setLiveCup] = useState<CupData | null>(null);

  useEffect(() => {
    if (props.canEdit) return;
    if (!databaseEnabled) {
      const syncLocal = () => setLiveCup(loadData().cup ?? null);
      window.addEventListener("storage", syncLocal);
      return () => window.removeEventListener("storage", syncLocal);
    }

    let active = true;
    let latestVersion = -Infinity;
    const acceptUpdate = ({ cup, version }: LiveCupUpdate) => {
      const timestamp = Date.parse(version);
      if (!active || timestamp <= latestVersion) return;
      latestVersion = timestamp;
      setLiveCup(cup);
    };
    const channel = typeof BroadcastChannel !== "undefined" ? new BroadcastChannel(liveCupChannel) : null;
    if (channel) channel.onmessage = (event: MessageEvent<LiveCupUpdate>) => acceptUpdate(event.data);
    let nextCheck: number | undefined;
    let request: AbortController | undefined;
    let refreshPending = false;
    const refresh = async () => {
      if (!active) return;
      if (request) {
        refreshPending = true;
        return;
      }
      window.clearTimeout(nextCheck);
      const controller = new AbortController();
      request = controller;
      const timeout = window.setTimeout(() => controller.abort(), 8000);
      try {
        const update = await loadLiveCup(controller.signal);
        if (update) acceptUpdate(update);
      } catch {
        // Keep the last successful score visible while the connection recovers.
      } finally {
        window.clearTimeout(timeout);
        request = undefined;
        if (active) {
          nextCheck = window.setTimeout(refresh, refreshPending ? 0 : 1500);
          refreshPending = false;
        }
      }
    };
    void refresh();
    const unsubscribe = subscribeToLiveCup(() => { void refresh(); });
    return () => {
      active = false;
      channel?.close();
      unsubscribe();
      request?.abort();
      window.clearTimeout(nextCheck);
    };
  }, [props.canEdit]);

  return <CupGame {...props} cup={props.canEdit ? props.cup : liveCup ?? props.cup} matchId={matchId} />;
}
