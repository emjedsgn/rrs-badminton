"use client";

import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ClubData } from "@/lib/types";
import { sessionDateTime } from "@/lib/calculations";
import { TrainingList } from "./training-list";
import { PageHeading } from "@/components/site/page-heading";
import { TrainingFilter, type TrainingFilterValue } from "./training-filter";

export function LatihanView({ data, filter, setFilter, canEdit, onCreate }: {
  data: ClubData;
  filter: TrainingFilterValue;
  setFilter: (value: TrainingFilterValue) => void;
  canEdit: boolean;
  onCreate: () => void;
}) {
  const sessions = data.sessions
    .filter((session) => filter === "Semua" || session.type === filter)
    .sort((a, b) => sessionDateTime(b) - sessionDateTime(a));
  return (
    <>
      <PageHeading title="Jadwal latihan" description="Tanggal, lokasi, dan detail latihan Rabuan dan Sabtuan." action={
        canEdit && <Button type="button" onClick={onCreate} className="min-h-11 px-4"><Plus aria-hidden="true" /> Tambah Latihan</Button>
      } />
      <div className="py-5">
        <TrainingFilter value={filter} onChange={setFilter}>
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            {sessions.length ? <TrainingList data={data} sessions={sessions} /> : <p className="px-4 py-6 text-sm text-slate-600">Belum ada jadwal pada filter ini.</p>}
          </div>
        </TrainingFilter>
      </div>
    </>
  );
}
