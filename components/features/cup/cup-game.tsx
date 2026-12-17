"use client";

import { useEffect, useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { AlertDialog } from "@base-ui/react/alert-dialog";
import { ArrowLeft, Check, Maximize, Minimize, Minus, Plus, RefreshCw, RotateCcw } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { clubPages } from "@/components/site/navigation";
import { cupRoundWinner, getCupRoundScore, isCupGroupStage, recordCupRound, cupRoundLayout, resolveCupMatches, updateCupMatch } from "@/lib/cup-bracket";
import type { CupData, CupMatch, CupRoundScore, ScoreboardTheme } from "@/lib/types";

const scoreboardThemes = {
  blue: {
    label: "Blue",
    background: "bg-[#0c3874]",
    awayBackground: "bg-[#082b5c]",
    foreground: "text-white",
    clubLogo: "/scoreboard-rrs-club.png",
    cupLogo: "/scoreboard-veteran-cup-red.png",
  },
  red: {
    label: "Sky Blue",
    background: "bg-[#AFD4FD]",
    awayBackground: "bg-[#A4CBF6]",
    foreground: "text-[#042A5E]",
    clubLogo: "/scoreboard-rrs-club-sky.png",
    cupLogo: "/scoreboard-veteran-cup-sky.png",
  },
} satisfies Record<ScoreboardTheme, { label: string; background: string; awayBackground: string; foreground: string; clubLogo: string; cupLogo: string }>;

const sponsorNames = "Ternak Raket, Ultras, Allia Tour, Ayam Goreng Balai Kota, Rumah Gigi Keluarga, Badminkids, dan Nana";

type RoundChange = (score: CupRoundScore) => CupRoundScore;

export function CupGame({ cup, matchId, canEdit, onGameChange, gameSavePending }: {
  cup: CupData;
  matchId: string;
  canEdit: boolean;
  gameSavePending: boolean;
  onGameChange: (change: (cup: CupData) => CupData, announce?: boolean) => void;
}) {
  const [fullscreenError, setFullscreenError] = useState("");
  const [fullscreen, setFullscreen] = useState(false);
  useEffect(() => {
    if (canEdit) return;
    const syncFullscreen = () => setFullscreen(document.fullscreenElement?.getAttribute("aria-labelledby") === "live-round");
    document.addEventListener("fullscreenchange", syncFullscreen);
    return () => document.removeEventListener("fullscreenchange", syncFullscreen);
  }, [canEdit]);
  const index = cup.matches.findIndex((match) => match.id === matchId);
  const match = cup.matches[index];
  const theme = match?.scoreboardTheme === "red" ? "red" : "blue";
  const colors = scoreboardThemes[theme];
  const teams = resolveCupMatches(cup.matches, cup.knockout).get(matchId);
  const homeId = teams?.homeId ?? "";
  const awayId = teams?.awayId ?? "";
  const homeName = cup.teams.find((team) => team.id === homeId)?.name;
  const awayName = cup.teams.find((team) => team.id === awayId)?.name;
  const { matchLabels } = cupRoundLayout(cup.matches);
  const sideName = (name: string | undefined, from: string | undefined) => {
    if (name) return name;
    if (from) return `${matchLabels.get(from) ?? "Game"} Winner`;
    return cup.knockout ? "Bye" : "Belum ditentukan";
  };
  const home = sideName(homeName, match?.homeFrom);
  const away = sideName(awayName, match?.awayFrom);
  const groupStage = match ? isCupGroupStage(match) : false;
  const rounds = (match?.roundScores ?? []).filter((round) => !groupStage || round.round === 1);
  const activeRound = groupStage ? 1 : match?.activeRound ?? rounds.at(-1)?.round ?? 1;
  const sets = confirmedSets(rounds);
  const saveMatchSettings = (changes: Pick<CupMatch, "activeRound" | "scoreboardTheme">, announce = false) => {
    onGameChange((current) => {
      if (!current.matches.some((item) => item.id === matchId)) throw new Error("CUP_MATCH_CHANGED");
      return {
        ...current,
        matches: current.matches.map((item) => item.id === matchId ? { ...item, ...changes } : item),
      };
    }, announce);
  };
  const saveRound = (change: RoundChange) => {
    onGameChange((current) => {
      const latest = current.matches.find((item) => item.id === matchId);
      const participants = resolveCupMatches(current.matches, current.knockout).get(matchId);
      if (!latest || participants?.homeId !== homeId || participants?.awayId !== awayId ||
        latest.round !== match?.round || (activeRound === 3 && !isThirdRoundAvailable(latest))) {
        throw new Error("CUP_MATCH_CHANGED");
      }
      const score = getCupRoundScore(latest, activeRound);
      const result = change(score);
      if (result === score) return current;
      const changes = recordCupRound(latest, result, homeId, awayId);
      return { ...current, matches: updateCupMatch(current.matches, matchId, changes, current.knockout) };
    });
  };

  if (!canEdit) {
    if (!match) {
      return <h1 className="grid min-h-dvh place-items-center bg-[#0c3874] p-4 text-center text-2xl font-semibold text-white">Pertandingan tidak ditemukan</h1>;
    }

    const score = getCupRoundScore(match, activeRound);
    const visibleSets = rounds.some((round) => round.round === 1 && cupRoundWinner(round)) ? sets : undefined;
    const controlClass = `size-11 bg-transparent text-inherit hover:text-inherit [&_svg]:size-6 ${theme === "red" ? "hover:bg-[#042A5E]/10 focus-visible:ring-[#042A5E]" : "hover:bg-white/10 focus-visible:ring-blue-200"}`;
    return (
      <section className={`flex h-dvh flex-col overflow-hidden pt-3 font-sans sm:pt-4 ${colors.background} ${colors.foreground}`} aria-labelledby="live-round">
        <header className="grid shrink-0 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-1 px-4 sm:gap-4 sm:px-8 lg:px-14">
          <Image src={colors.clubLogo} alt="RRS Badminton Club" width={504} height={504} unoptimized
            className="h-auto w-[clamp(2rem,min(11vw,8dvh),5rem)]" />
          <div className="grid min-w-0 grid-cols-[2.75rem_minmax(0,1fr)_2.75rem] items-center">
            <Link href={clubPages["About Cup"]} aria-label="Kembali ke bagan pertandingan" title="Kembali ke bagan pertandingan"
              className={buttonVariants({ variant: "ghost", size: "icon-lg", className: controlClass })}>
              <ArrowLeft aria-hidden="true" />
            </Link>
            <div className="flex min-w-0 flex-col items-center justify-center gap-1 wrap-anywhere text-center text-[clamp(0.875rem,2.5vw,2.5rem)] leading-tight font-semibold md:flex-row md:gap-8">
              <span>{matchLabels.get(matchId)}</span>
              <h1 id="live-round">Round {activeRound}</h1>
            </div>
            <Button type="button" variant="ghost" size="icon-lg"
              aria-label={fullscreen ? "Keluar dari layar penuh" : "Layar penuh"}
              title={fullscreen ? "Keluar dari layar penuh" : "Layar penuh"}
              className={controlClass}
              onClick={async (event) => {
                const scoreboard = event.currentTarget.closest("section");
                try {
                  if (!scoreboard?.requestFullscreen) throw new Error("Fullscreen unavailable");
                  if (document.fullscreenElement === scoreboard) {
                    await document.exitFullscreen();
                  } else {
                    await scoreboard.requestFullscreen();
                  }
                  setFullscreenError("");
                } catch {
                  setFullscreenError("Gunakan menu layar penuh di browser.");
                }
              }}>
              {fullscreen ? <Minimize aria-hidden="true" /> : <Maximize aria-hidden="true" />}
            </Button>
          </div>
          <Image src={colors.cupLogo} alt="RRS Veteran Cup" width={565} height={594} unoptimized
            className="h-auto w-[clamp(2rem,min(11vw,8dvh),5rem)]" />
        </header>
        {fullscreenError && <p role="status" className="mt-2 px-4 text-right text-sm sm:px-8 lg:px-14">{fullscreenError}</p>}
        <dl aria-live="polite" aria-atomic="true" className="mt-2 grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] grid-rows-2 gap-x-2 divide-y divide-current/25 [container-type:size] sm:gap-x-8">
          {[{ side: "home", name: home, score: score.home, sets: visibleSets?.home }, { side: "away", name: away, score: score.away, sets: visibleSets?.away }].map((team) => (
            <div key={team.side} className={`col-span-3 grid min-h-0 grid-cols-subgrid items-center px-4 py-1 sm:px-8 lg:px-14 ${team.side === "away" ? colors.awayBackground : ""}`}>
              <dt className="flex min-w-0 items-center gap-2 wrap-anywhere text-[min(clamp(1.625rem,5.4vw,6.5rem),13cqh)] leading-tight font-bold sm:gap-4">
                <TeamName name={team.name} />
              </dt>
              <dd className="text-center text-[min(clamp(1.75rem,4vw,4rem),20cqh)] leading-none font-medium lining-nums tabular-nums">
                {team.sets !== undefined && <>{team.sets}<span className="sr-only"> set dimenangkan</span></>}
              </dd>
              <dd className="@container min-w-0 text-right leading-none font-bold lining-nums tabular-nums [--shuttle-size:min(clamp(1.75rem,6vw,6rem),25cqh)] [--marker-space:calc(var(--shuttle-size)+1rem)] [--score-size:min(clamp(4.25rem,23vw,28rem),calc(50cqh-0.75rem))] md:max-xl:[--marker-space:0px] md:max-xl:[--score-size:min(clamp(4.25rem,28vw,28rem),calc(50cqh-var(--shuttle-size)-0.75rem))] md:max-xl:[--shuttle-size:clamp(1.75rem,5svh,3.5rem)]">
                <span className="inline-flex items-center gap-2 sm:gap-4 md:max-xl:flex-col md:max-xl:gap-0">
                  {score.lastScoringSide === team.side ? (
                    <span role="img" aria-label="Poin terakhir" className="size-[var(--shuttle-size)] shrink-0 bg-[#E23150] mask-[url(/shuttlecock.svg)] mask-contain mask-center mask-no-repeat md:max-xl:order-last" />
                  ) : (
                    <span aria-hidden="true" className="hidden size-[var(--shuttle-size)] md:max-xl:order-last md:max-xl:block" />
                  )}
                  <span style={{ fontSize: `min(var(--score-size), calc((100cqi - ${score.lastScoringSide === team.side ? "var(--marker-space)" : "0px"}) / ${String(team.score).length * 0.65}))` }}>
                    {team.score}
                  </span>
                </span>
              </dd>
            </div>
          ))}
        </dl>
        <footer className={`flex shrink-0 justify-center border-t border-current/20 px-4 py-2 sm:px-8 lg:px-14 ${colors.awayBackground}`}>
          {theme === "red" ? (
            <div role="img" aria-label={sponsorNames}
              className="aspect-[3652/245] max-h-[9dvh] w-full max-w-5xl bg-[#08397C] mask-[url(/cup-sponsors.png)] mask-contain mask-center mask-no-repeat" />
          ) : (
            <Image src="/cup-sponsors.png" width={3652} height={245} unoptimized alt={sponsorNames}
              className="h-auto max-h-[9dvh] w-full max-w-5xl object-contain" />
          )}
        </footer>
      </section>
    );
  }

  return (
    <article className="mx-auto max-w-4xl overflow-hidden rounded-2xl border border-slate-200 bg-white font-sans shadow-sm">
      <header className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 bg-[#08397C] px-4 py-3 text-white sm:px-8 sm:py-4">
        <Link href={clubPages["About Cup"]} aria-label="Kembali ke bagan pertandingan"
          className="inline-flex min-h-11 items-center gap-2 justify-self-start rounded-full px-1 text-sm font-semibold hover:text-blue-100 focus-visible:outline-2 focus-visible:outline-white">
          <ArrowLeft className="size-5 shrink-0" aria-hidden="true" /> Kembali
        </Link>
        <h1 className="max-w-40 text-center text-sm font-semibold tracking-tight sm:max-w-72 sm:text-lg">
          {matchLabels.get(matchId) ?? "Pertandingan"}
        </h1>
        {match && (
          <span className="justify-self-end whitespace-nowrap text-sm font-semibold tabular-nums sm:text-base">
            Round {activeRound}
          </span>
        )}
      </header>
      {match ? (
      <div className="p-4 sm:p-8">
        <GameRounds match={match} groupStage={groupStage} roundNumber={activeRound} home={home} away={away} sets={sets}
          gameSavePending={gameSavePending}
          onSelectRound={(round) => {
            if (round !== activeRound) saveMatchSettings({ activeRound: round });
          }}
          colorPicker={(
            <fieldset className="ml-auto">
              <legend className="mb-2 text-sm font-medium sm:text-base">Warna papan skor</legend>
              <div className="flex justify-end">
                {(["blue", "red"] as const).map((option) => (
                  <Button key={option} type="button" variant="ghost" size="icon-lg"
                    aria-label={scoreboardThemes[option].label} aria-pressed={theme === option}
                    className="group/swatch size-11 hover:bg-transparent"
                    onClick={() => {
                      if (option === theme) return;
                      saveMatchSettings({ scoreboardTheme: option }, true);
                    }}>
                    <span className={`grid size-7 place-items-center rounded-full group-aria-pressed/swatch:ring-2 group-aria-pressed/swatch:ring-primary group-aria-pressed/swatch:ring-offset-2 sm:size-8 ${scoreboardThemes[option].background} ${option === "blue" ? "text-white" : "text-slate-950"}`}>
                      {theme === option && <Check aria-hidden="true" className="size-4" strokeWidth={3} />}
                    </span>
                  </Button>
                ))}
              </div>
            </fieldset>
          )}
          onSave={canEdit && homeName && awayName && homeId !== awayId ? saveRound : undefined} />
      </div>
      ) : (
        <p className="p-5 font-semibold">Pertandingan tidak ditemukan</p>
      )}
    </article>
  );
}

function confirmedSets(rounds: CupRoundScore[]) {
  const sets = { home: 0, away: 0 };
  for (const round of rounds) {
    const winner = cupRoundWinner(round);
    if (winner) sets[winner]++;
  }
  return sets;
}

function TeamName({ name }: { name: string }) {
  return (
    <span className="min-w-0">{name.split("/").map((player) => player.trim()).filter(Boolean).map((player, index) => (
      <span key={index} className="block">{player}</span>
    ))}</span>
  );
}

function isThirdRoundAvailable(match: CupMatch) {
  return match.score === "1–1" || Boolean(match.roundScores?.some((item) => item.round === 3));
}

function GameRounds({ match, groupStage, roundNumber, home, away, sets, colorPicker, onSelectRound, onSave, gameSavePending }: {
  groupStage: boolean;
  gameSavePending: boolean;
  sets: { home: number; away: number };
  roundNumber: number;
  onSelectRound: (round: number) => void;
  colorPicker: ReactNode;
  match: CupMatch;
  home: string;
  away: string;
  onSave?: (change: RoundChange) => void;
}) {
  const thirdRoundAvailable = isThirdRoundAvailable(match);
  const values = getCupRoundScore(match, roundNumber);

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-x-2 gap-y-4 sm:grid sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
        {onSave ? (
          <fieldset>
            <legend className="mb-2 text-sm font-medium sm:text-base">Round</legend>
            <div className="flex gap-1 sm:gap-2">
              {(groupStage ? [1] : [1, 2, 3]).map((round) => (
                <Button key={round} type="button" variant={roundNumber === round ? "default" : "outline"}
                  size="icon-lg" aria-label={`Round ${round}`} aria-pressed={roundNumber === round} disabled={round === 3 && !thirdRoundAvailable}
                  onClick={() => onSelectRound(round)} className={`size-11 rounded-full text-base font-bold sm:size-14 sm:text-xl ${roundNumber === round ? "" : "border-slate-200 bg-slate-50"}`}>
                  {round}
                </Button>
              ))}
            </div>
          </fieldset>
        ) : (
          <p className="text-sm font-semibold text-slate-600">Round {roundNumber}</p>
        )}
        <Button type="button" variant="outline" title="Muat ulang skor"
          className="hidden h-11 gap-2 px-3 sm:inline-flex" disabled={gameSavePending} onClick={() => window.location.reload()}>
          <RefreshCw aria-hidden="true" className="size-5" />
          Refresh
        </Button>
        {colorPicker}
      </div>
      <section aria-label="Skor" className="mt-6 sm:mt-8">
        <GameScore home={home} away={away} sets={sets} score={values} onSave={onSave} />
      </section>
    </>
  );
}

function GameScore({ home, away, sets, score, onSave }: {
  sets: { home: number; away: number };
  home: string;
  away: string;
  score: CupRoundScore;
  onSave?: (change: RoundChange) => void;
}) {
  const teams = [{ side: "home", name: home }, { side: "away", name: away }] as const;
  const leader = score.home === score.away ? null : score.home > score.away ? "home" : "away";
  const winner = cupRoundWinner(score);
  const scoreButtonClass = "row-start-1 h-20 w-[clamp(4.25rem,22vw,7rem)] rounded-xl sm:h-[5.25rem] sm:w-[clamp(6rem,10vw,8rem)] lg:h-24";
  const changeScore = (side: "home" | "away", amount: number) => {
    if (!onSave) return;
    onSave((current) => {
      const points = current[side] + amount;
      if (points < 0 || !Number.isSafeInteger(points)) return current;
      const next = { ...current, [side]: points, winner: cupRoundWinner(current) };
      if (amount > 0) next.lastScoringSide = side;
      if (next.home === 0 && next.away === 0) delete next.lastScoringSide;
      return { ...next, winner: cupRoundWinner(next) };
    });
    navigator.vibrate?.(15);
  };

  return (
    <>
      <div className="grid gap-3 md:grid-cols-2">
        {teams.map(({ side, name }) => (
          <div key={side} className="min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
            <div className="flex min-w-0 items-center justify-between gap-3 border-b border-slate-200 bg-slate-200/65 px-4 py-3 text-sm font-bold text-slate-800 sm:text-base">
              <p className="min-w-0 truncate" title={name}>{name}</p>
              <span className="shrink-0 lining-nums tabular-nums">{sets[side]}<span className="sr-only"> set dimenangkan</span></span>
            </div>
            <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-1.5 px-3 py-6 sm:gap-4 sm:px-5 sm:py-10 md:max-lg:gap-2 md:max-lg:px-3">
              {onSave && <Button type="button" variant="destructive" size="icon-lg" aria-label={`Kurangi skor ${name}`}
                className={`col-start-1 bg-red-700 text-white hover:bg-red-800 ${scoreButtonClass}`}
                disabled={score[side] === 0} onClick={() => changeScore(side, -1)}>
                <Minus aria-hidden="true" className="size-8 sm:size-9" />
              </Button>}
              <output aria-label={`Skor ${name}`}
                className="col-start-2 row-start-1 wrap-anywhere text-center text-5xl leading-none font-bold lining-nums tabular-nums max-[359px]:text-4xl sm:text-7xl md:max-lg:text-6xl">
                {score[side]}
              </output>
              {onSave && <Button type="button" size="icon-lg" aria-label={`Tambah skor ${name}`}
                className={`col-start-3 justify-self-end ${scoreButtonClass}`}
                disabled={score[side] >= Number.MAX_SAFE_INTEGER} onClick={() => changeScore(side, 1)}>
                <Plus aria-hidden="true" className="size-8 sm:size-9" />
              </Button>}
            </div>
          </div>
        ))}
      </div>
      {onSave && <div className="mt-5 grid grid-cols-2 items-center gap-2 border-t border-slate-200 pt-5 sm:flex sm:flex-wrap sm:gap-3">
        <Button type="button" disabled={!leader || winner === leader} className="h-12 w-full bg-green-700 px-4 text-white hover:bg-green-800 sm:w-auto sm:px-6"
          onClick={() => onSave((current) => {
            const currentLeader = Math.sign(current.home - current.away);
            if (currentLeader !== (leader === "home" ? 1 : -1)) throw new Error("CUP_MATCH_CHANGED");
            return { ...current, winner: leader };
          })}>
          Set Winner
        </Button>
        {winner && <p className="text-sm font-semibold text-green-700 max-sm:col-span-2 max-sm:row-start-2">Round winner: {winner === "home" ? home : away}</p>}
        <AlertDialog.Root>
          <AlertDialog.Trigger render={
            <Button type="button" variant="outline" disabled={score.home === 0 && score.away === 0}
              className="h-12 w-full px-4 text-destructive sm:ml-auto sm:w-auto sm:px-6" />
          }>
            <RotateCcw className="hidden min-[420px]:block" aria-hidden="true" /> Reset Score
          </AlertDialog.Trigger>
          <AlertDialog.Portal>
            <AlertDialog.Backdrop className="fixed inset-0 z-[90] bg-slate-950/40" />
            <AlertDialog.Popup className="fixed top-1/2 left-1/2 z-[91] w-[calc(100%-2rem)] max-w-md -translate-1/2 rounded-2xl border border-slate-200 bg-white p-5 text-slate-900 shadow-xl">
              <AlertDialog.Title className="text-lg font-semibold">Reset skor Round {score.round}?</AlertDialog.Title>
              <AlertDialog.Description className="mt-2 text-sm text-slate-600">
                Skor ronde ini akan kembali ke 0–0. Jika ronde sudah memiliki pemenang, hasil pertandingan dan bagan akan dihitung ulang.
              </AlertDialog.Description>
              <div className="mt-5 flex flex-wrap justify-end gap-2">
                <AlertDialog.Close render={<Button type="button" variant="outline" className="min-h-11" />}>Batal</AlertDialog.Close>
                <AlertDialog.Close render={<Button type="button" variant="destructive" className="min-h-11" />}
                  onClick={() => onSave((current) => ({ round: current.round, home: 0, away: 0, winner: null }))}>
                  Reset skor
                </AlertDialog.Close>
              </div>
            </AlertDialog.Popup>
          </AlertDialog.Portal>
        </AlertDialog.Root>
      </div>}
    </>
  );
}
