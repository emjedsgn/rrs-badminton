import { shortRupiah, totals } from "@/lib/calculations";
import type { ClubData } from "@/lib/types";

export function HeroFinances({ data, ready }: { data: ClubData; ready: boolean }) {
  return (
    <dl aria-label="Saldo klub" className="grid grid-cols-2 divide-x divide-slate-200 rounded-2xl border border-slate-200 bg-white shadow-sm">
      {(["Rabuan", "Sabtuan"] as const).map((type) => (
        <div key={type} className="min-w-0 p-4 xl:p-6">
          <dt className="text-sm font-medium text-primary">Saldo {type}</dt>
          <dd className="mt-1 text-xl leading-tight font-semibold tracking-tight tabular-nums [overflow-wrap:anywhere] sm:text-2xl xl:text-3xl">
            {ready ? shortRupiah(totals(data, type).balance) : "Memuat…"}
          </dd>
        </div>
      ))}
    </dl>
  );
}
