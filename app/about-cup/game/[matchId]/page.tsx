"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { CupGame } from "@/components/features/cup/cup-game";
import { useClubPage } from "@/components/site/club-page-context";
import { databaseEnabled, liveCupChannel, loadLiveCup, type LiveCupUpdate } from "@/lib/database";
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
      if (!active || timestamp < latestVersion) return;
      latestVersion = timestamp;
      setLiveCup(cup);
    };
    const channel = typeof BroadcastChannel !== "undefined" ? new BroadcastChannel(liveCupChannel) : null;
    if (channel) channel.onmessage = (event: MessageEvent<LiveCupUpdate>) => acceptUpdate(event.data);
    let nextCheck: number;
    let request: AbortController;
    const refresh = async () => {
      request = new AbortController();
      const timeout = window.setTimeout(() => request.abort(), 8000);
      try {
        const update = await loadLiveCup(request.signal);
        if (update) acceptUpdate(update);
      } catch {
        // Keep the last successful score visible while the connection recovers.
      } finally {
        window.clearTimeout(timeout);
        if (active) nextCheck = window.setTimeout(refresh, 1500);
      }
    };
    void refresh();
    return () => {
      active = false;
      channel?.close();
      request.abort();
      window.clearTimeout(nextCheck);
    };
  }, [props.canEdit]);

  return <CupGame {...props} cup={props.canEdit ? props.cup : liveCup ?? props.cup} matchId={matchId} />;
}
