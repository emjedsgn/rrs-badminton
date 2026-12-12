"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { Maximize, Minimize, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { CupData, CupMatch } from "@/lib/types";
import { cupRoundWinner, cupRoundLayout, resolveCupMatches } from "@/lib/cup-bracket";
import { cupGameHref } from "@/components/site/navigation";

export function CupBracket({ cup, linkGames = false, action }: { cup: CupData; linkGames?: boolean; action?: ReactNode }) {
  const bracketRef = useRef<HTMLElement>(null);
  const bracketAreaRef = useRef<HTMLDivElement>(null);
  const bracketContentRef = useRef<HTMLDivElement>(null);
  const [fullscreen, setFullscreen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const isExpanded = fullscreen || expanded;
  const hasMatches = cup.matches.length > 0;

  useLayoutEffect(() => {
    const area = bracketAreaRef.current;
    const content = bracketContentRef.current;
    if (!isExpanded || !hasMatches || !area || !content) return;

    const fitBracket = () => {
      if (!content.offsetWidth || !content.offsetHeight) return;
      const scale = Math.min(
        1.5,
        Math.max(0, area.clientWidth - 8) / content.offsetWidth,
        Math.max(0, area.clientHeight - 8) / content.offsetHeight,
      );
      content.style.setProperty("--bracket-scale", String(scale));
    };

    fitBracket();
    const observer = new ResizeObserver(fitBracket);
    observer.observe(area);
    observer.observe(content);
    return () => {
      observer.disconnect();
      content.style.removeProperty("--bracket-scale");
    };
  }, [isExpanded, hasMatches]);

  useEffect(() => {
    if (!linkGames) return;
    const syncFullscreen = () => setFullscreen(document.fullscreenElement === bracketRef.current);
    document.addEventListener("fullscreenchange", syncFullscreen);
    return () => document.removeEventListener("fullscreenchange", syncFullscreen);
  }, [linkGames]);

  useEffect(() => {
    if (!expanded) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setExpanded(false);
    };
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [expanded]);

  const toggleFullscreen = async () => {
    const bracket = bracketRef.current;
    if (!bracket) return;
    if (expanded) {
      setExpanded(false);
    } else if (document.fullscreenElement === bracket) {
      await document.exitFullscreen();
    } else {
      try {
        if (!bracket.requestFullscreen) throw new Error("Fullscreen unavailable");
        await bracket.requestFullscreen();
      } catch {
        setExpanded(true);
      }
    }
  };

  const names = new Map(cup.teams.map((team) => [team.id, team.name]));
  const { rounds, matchLabels } = cupRoundLayout(cup.matches);
  const resolved = resolveCupMatches(cup.matches, cup.knockout);
  const final = cup.matches.at(-1);
  const champion = final ? names.get(resolved.get(final.id)?.winnerId ?? "") : undefined;

  const logo = cup.logo || "/rrs-veteran-cup.png";
  const fullscreenLabel = isExpanded ? "Keluar dari layar penuh" : "Layar penuh";
  const logoHeight = isExpanded ? "h-[clamp(3rem,min(11vw,12dvh),5.5rem)]" : "h-10 sm:h-12";
  const columnWidth = isExpanded ? "w-48 lg:w-52 xl:w-64" : "w-44 sm:w-48";
  const bracketText = isExpanded ? "text-base xl:text-lg" : "text-sm";
  const Heading = linkGames ? "h1" : "h2";
  return (
    <section ref={bracketRef} className={`flex min-w-0 flex-col border border-[#08397C] bg-[#08397C] p-4 text-white sm:p-6 ${expanded ? "fixed inset-0 z-[100]" : "rounded-xl"} ${isExpanded ? "overflow-hidden" : ""}`}>
      <header className="grid shrink-0 grid-cols-[2.75rem_minmax(0,1fr)_2.75rem] items-center gap-x-1 gap-y-2 sm:gap-x-3 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
        <div className="col-start-2 row-start-1 flex min-w-0 items-center justify-center gap-2 sm:gap-4">
          <Image unoptimized src="/scoreboard-rrs-club.png" alt="RRS Badminton Club" width={504} height={504} className={`w-auto shrink-0 object-contain ${logoHeight}`} />
          <Image unoptimized src={logo} alt="" width={155} height={50} className={`w-auto min-w-0 object-contain ${logoHeight} ${isExpanded ? "max-w-[min(44vw,18rem)]" : "max-w-36"}`} />
          <Heading className="sr-only">{cup.name || "Fun Match"}</Heading>
        </div>
        <div className={`flex items-center gap-2 justify-self-end ${action ? "col-span-3 row-start-2 md:col-span-1 md:col-start-3 md:row-start-1" : "col-start-3 row-start-1"}`}>
          {action}
          {linkGames && (
            <Button type="button" variant="ghost" size="icon-lg" onClick={toggleFullscreen}
              aria-label={fullscreenLabel} title={fullscreenLabel}
              className="size-11 text-white hover:bg-white/10 hover:text-white focus-visible:ring-blue-200">
              {isExpanded ? <Minimize className="size-6" aria-hidden="true" /> : <Maximize className="size-6" aria-hidden="true" />}
            </Button>
          )}
        </div>
      </header>
      {hasMatches ? (
        <div ref={bracketAreaRef} tabIndex={isExpanded ? undefined : 0} role="region" aria-label="Bagan pertandingan"
          className={`mt-4 flex min-h-0 w-full flex-1 flex-col self-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${isExpanded ? "relative max-w-[100rem] overflow-clip" : "max-w-6xl overflow-auto overscroll-contain p-1"}`}>
          <div ref={bracketContentRef} className={`flex w-max gap-8 ${isExpanded ? "absolute top-1/2 left-1/2 -translate-1/2 scale-(--bracket-scale)" : "my-auto min-w-full"}`}>
            {[...rounds].map(([round, matches]) => (
              <section key={round} className={`flex flex-1 flex-col ${columnWidth}`}>
                <h3 className={`mb-3 font-semibold text-white/65 ${bracketText}`}>{round}</h3>
                <ol className="flex flex-1 flex-col">
                  {matches.map((match, index) => {
                    const result = resolved.get(match.id);
                    const winners = (match.roundScores ?? []).map(cupRoundWinner);
                    const sides = (["homeId", "awayId"] as const).map((side) => {
                      const teamId = result?.[side] ?? "";
                      const from = side === "homeId" ? match.homeFrom : match.awayFrom;
                      const name = names.get(teamId) ?? (from ? `${matchLabels.get(from) ?? "Game"} Winner` : cup.knockout ? "Bye" : "Belum ditentukan");
                      const wins = winners.filter((winner) => winner === (side === "homeId" ? "home" : "away")).length;
                      return { side, teamId, from, name, wins };
                    });
                    const card = (
                      <>
                        {sides.map(({ side, teamId, name, wins }) => {
                          const won = Boolean(teamId && teamId === result?.winnerId);
                          const lost = Boolean(teamId && result?.winnerId && !won);
                          return (
                            <span key={side} className={`flex items-center justify-between gap-2 border-b border-blue-200 last:border-b-0 ${isExpanded ? "px-4 py-3" : "px-3 py-2"} ${won ? "font-bold" : teamId ? "font-semibold" : "font-normal"} ${lost ? "text-blue-950/45" : ""}`}>
                              <span className="min-w-0 wrap-anywhere">{name}{won && <span className="sr-only">, pemenang</span>}</span>
                              {teamId && <span className="shrink-0 font-bold tabular-nums">{wins}<span className="sr-only"> set dimenangkan</span></span>}
                            </span>
                          );
                        })}
                      </>
                    );
                    const cardClass = `block w-full overflow-hidden rounded-md border border-white bg-white text-left text-blue-950 ${bracketText}`;
                    return (
                      <li key={match.id} className={`relative flex flex-1 items-center py-2 ${isExpanded ? "min-h-[clamp(7.5rem,17dvh,10rem)]" : "min-h-28"}`}>
                        {cup.knockout && (
                          <span aria-hidden="true" className={
                            matches.length === 1
                              ? "absolute top-1/2 left-full w-8 border-t border-white"
                              : `absolute left-full h-1/2 w-4 border-r border-white ${index % 2 === 0 ? "top-1/2 border-t after:absolute after:bottom-0 after:left-full after:w-4 after:border-t after:border-white" : "top-0 border-b"}`
                          } />
                        )}
                        {linkGames ? (
                          <Link href={cupGameHref(match.id)}
                            aria-label={`${matchLabels.get(match.id) ?? round}: ${sides.map(({ name, teamId, wins }) => teamId ? `${name}, ${wins} set` : name).join(" vs ")}`}
                            className={`${cardClass} hover:ring-2 hover:ring-blue-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white`}>
                            {card}
                          </Link>
                        ) : <article className={cardClass}>{card}</article>}
                      </li>
                    );
                  })}
                </ol>
              </section>
            ))}
            {cup.knockout && (
              <section className={`flex flex-1 flex-col ${columnWidth}`}>
                <h3 className={`mb-3 font-semibold text-white/65 ${bracketText}`}>Juara</h3>
                <div className="flex flex-1 items-center">
                  <p className={`flex w-full items-center gap-2 rounded-md border border-white bg-white px-3 py-3 font-bold text-blue-950 ${bracketText}`}>
                    <Trophy className="size-5 shrink-0 text-amber-700" aria-hidden="true" />
                    <span className="min-w-0 wrap-anywhere">{champion ?? "Winner"}</span>
                  </p>
                </div>
              </section>
            )}
          </div>
        </div>
      ) : <p className="mt-3 text-sm text-blue-50">Bagan pertandingan belum tersedia.</p>}
      {linkGames && (
        <footer className="mt-3 flex shrink-0 justify-center border-t border-white/20 pt-3">
          <Image src="/cup-sponsors.png" width={3652} height={245} unoptimized
            alt="Ternak Raket, Ultras, Allia Tour, Ayam Goreng Balai Kota, Rumah Gigi Keluarga, Badminkids, dan Nana"
            className={`h-auto w-full ${isExpanded ? "max-w-6xl" : "max-w-4xl"}`} />
        </footer>
      )}
    </section>
  );
}
