"use client";

import { PengeluaranView } from "@/components/features/pengeluaran/pengeluaran-view";
import { useClubPage } from "@/components/site/club-page-context";

export default function FinancePage() {
  return <PengeluaranView {...useClubPage("finance")} />;
}
