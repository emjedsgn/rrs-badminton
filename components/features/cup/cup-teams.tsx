import type { CupTeam } from "@/lib/types";

export function CupTeams({ teams }: { teams: CupTeam[] }) {
  return (
    <section>
      <h2 className="text-xl font-semibold tracking-tight text-slate-900">Tim peserta</h2>
      {teams.length ? (
        <ul className="mt-4 overflow-hidden divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white shadow-sm [&>li:nth-child(even)]:bg-slate-50/70">
          {teams.map((team) => <li key={team.id} className="break-words px-4 py-4 sm:px-6 text-sm text-slate-700">{team.name}</li>)}
        </ul>
      ) : <p className="mt-3 text-sm text-slate-600">Belum ada tim terdaftar.</p>}
    </section>
  );
}
