"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { clubPages } from "@/components/site/navigation";
import type { ClubData } from "@/lib/types";
import { sessionDateTime } from "@/lib/calculations";
import { TrainingList } from "../latihan/training-list";
import { ClubHero } from "./club-hero";

export function HomeView({ data, ready, onCreate }: {
  data: ClubData;
  ready: boolean;
  onCreate: () => void;
}) {
  const recent = [...data.sessions].sort((a, b) => sessionDateTime(b) - sessionDateTime(a)).slice(0, 5);

  return (
    <div className="home-page">
      <ClubHero data={data} ready={ready} onCreate={onCreate} />
      <section aria-labelledby="home-schedule-title" className="home-frame mb-10 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm sm:mb-14">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-4 sm:px-6">
          <h2 id="home-schedule-title" className="text-xl font-semibold tracking-tight sm:text-2xl">Jadwal Latihan</h2>
          <Link href={clubPages.Jadwal} className="inline-flex min-h-11 items-center gap-1 rounded-md px-2 text-sm font-semibold text-primary hover:underline">
            Lihat jadwal <ChevronRight size={16} aria-hidden="true" />
          </Link>
        </div>
        {!ready ? (
          <p role="status" className="px-4 py-5 text-sm text-slate-600 sm:px-6">Memuat jadwal latihan…</p>
        ) : recent.length ? (
          <TrainingList data={data} sessions={recent} />
        ) : (
          <p className="px-4 py-5 text-sm text-slate-600 sm:px-6">Belum ada jadwal latihan.</p>
        )}
      </section>
    </div>
  );
}
