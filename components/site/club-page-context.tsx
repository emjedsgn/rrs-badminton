"use client";

import { createContext, useContext, type ComponentProps } from "react";
import type { AnggotaView } from "@/components/features/anggota/anggota-view";
import type { CupView } from "@/components/features/cup/cup-view";
import type { HomeView } from "@/components/features/home/home-view";
import type { DetailSessionScreen } from "@/components/features/latihan/detail-session-screen";
import type { CupData, Session } from "@/lib/types";
import type { LatihanView } from "@/components/features/latihan/latihan-view";
import type { PengeluaranView } from "@/components/features/pengeluaran/pengeluaran-view";

type ClubPageProps = {
  home: ComponentProps<typeof HomeView>;
  training: ComponentProps<typeof LatihanView>;
  trainingDetail: Omit<ComponentProps<typeof DetailSessionScreen>, "session"> & { session?: Session; ready: boolean };
  finance: ComponentProps<typeof PengeluaranView>;
  members: ComponentProps<typeof AnggotaView>;
  cup: ComponentProps<typeof CupView> & {
    onGameChange: (change: (cup: CupData) => CupData, announce?: boolean) => void;
    gameSavePending: boolean;
  };
};

export const ClubPageContext = createContext<ClubPageProps | null>(null);

export function useClubPage<Key extends keyof ClubPageProps>(page: Key) {
  const context = useContext(ClubPageContext);
  if (!context) throw new Error("Club page requires the club layout.");
  return context[page];
}
