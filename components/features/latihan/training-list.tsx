import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { trainingDetailHref } from "@/components/site/navigation";
import type { ClubData } from "@/lib/types";
import { formatDate, sessionIncome, shortRupiah } from "@/lib/calculations";
import { buttonVariants } from "@/components/ui/button";

export function TrainingList({ data, sessions }: { data: ClubData; sessions: ClubData["sessions"] }) {
  return (
    <ul className="divide-y divide-slate-200">
      {sessions.map((session) => (
        <li key={session.id} className="even:bg-slate-50/70">
          <Link href={trainingDetailHref(session.id)}
            className={buttonVariants({ variant: "ghost", className: "h-auto min-h-[72px] w-full justify-start gap-2 rounded-none px-4 py-3 text-left font-normal whitespace-normal hover:bg-blue-50 focus-visible:-outline-offset-2 focus-visible:outline-2 focus-visible:outline-primary sm:gap-4 sm:px-6" })}>
            <time dateTime={session.date} className="grid size-9 shrink-0 place-items-center rounded-full bg-blue-100 text-sm font-semibold text-[#08397c] sm:size-10 sm:text-base">
              {formatDate(session.date, { day: "numeric", timeZone: "Asia/Jakarta" })}
            </time>
            <span className="min-w-0 flex-1">
              <span className="block text-sm leading-snug font-semibold sm:text-base">
                {formatDate(session.date, { month: "long", year: "numeric", timeZone: "Asia/Jakarta" })}
              </span>
              <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm leading-snug text-slate-600">
                {session.time} · {session.venue}
                <span className={`rounded-full px-2 text-xs font-semibold ${session.type === "Rabuan" ? "bg-[#bad5fa] text-[#08397c]" : "bg-[#fbabb966] text-[#94031d]"}`}>{session.type}</span>
              </span>
              <span className="mt-1 block text-xs text-slate-600 sm:hidden">{session.participantIds.length} Peserta</span>
            </span>
            <span className="hidden shrink-0 text-sm text-slate-600 sm:inline">{session.participantIds.length} Peserta</span>
            <span className="shrink-0 text-xs font-semibold text-green-700 tabular-nums sm:text-sm">+{shortRupiah(sessionIncome(data, session.id))}</span>
            <ChevronRight aria-hidden="true" className="hidden size-4 shrink-0 text-slate-500 sm:block" />
          </Link>
        </li>
      ))}
    </ul>
  );
}
