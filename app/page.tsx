"use client";

import { HomeView } from "@/components/features/home/home-view";
import { useClubPage } from "@/components/site/club-page-context";

export default function HomePage() {
  return <HomeView {...useClubPage("home")} />;
}
