"use client";

import { AnggotaView } from "@/components/features/anggota/anggota-view";
import { useClubPage } from "@/components/site/club-page-context";

export default function MembersPage() {
  return <AnggotaView {...useClubPage("members")} />;
}
