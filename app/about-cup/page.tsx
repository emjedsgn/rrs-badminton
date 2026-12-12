"use client";

import { CupView } from "@/components/features/cup/cup-view";
import { useClubPage } from "@/components/site/club-page-context";

export default function CupPage() {
  return <CupView {...useClubPage("cup")} />;
}
