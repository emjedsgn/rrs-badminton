"use client";

import { shortRupiah } from "@/lib/calculations";

export function BalanceCard({ label, value, size = "default" }: {
  label: string;
  value: number | null;
  size?: "default" | "large";
}) {
  return (
    <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-3 sm:p-5">
      <p className="text-xs font-semibold text-slate-600 sm:text-sm">{label}</p>
      <p className={`mt-2 [overflow-wrap:anywhere] font-semibold tabular-nums text-slate-900 ${size === "large" ? "text-3xl tracking-tight sm:text-4xl" : "text-lg sm:text-2xl"}`}>
        {value === null ? "Memuat…" : shortRupiah(value)}
      </p>
    </div>
  );
}
