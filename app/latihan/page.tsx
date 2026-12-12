"use client";

import { LatihanView } from "@/components/features/latihan/latihan-view";
import { useClubPage } from "@/components/site/club-page-context";

export default function TrainingPage() {
  return <LatihanView {...useClubPage("training")} />;
}
