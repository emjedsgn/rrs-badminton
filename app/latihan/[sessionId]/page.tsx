"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { DetailSessionScreen } from "@/components/features/latihan/detail-session-screen";
import { useClubPage } from "@/components/site/club-page-context";
import { clubPages } from "@/components/site/navigation";

export default function TrainingDetailPage() {
  const { session, ready, ...detail } = useClubPage("trainingDetail");

  return (
    <div className="mx-auto max-w-4xl">
      <Link href={clubPages.Jadwal} className="mb-3 inline-flex min-h-11 items-center gap-2 rounded-md text-sm font-semibold text-primary hover:underline">
        <ArrowLeft size={16} aria-hidden="true" /> Jadwal latihan
      </Link>
      {session ? (
        <DetailSessionScreen {...detail} session={session} />
      ) : !ready ? (
        <p role="status" className="py-4 text-sm text-slate-600">Memuat detail latihan…</p>
      ) : (
        <h1 className="text-2xl font-semibold tracking-tight">Jadwal latihan tidak ditemukan</h1>
      )}
    </div>
  );
}
