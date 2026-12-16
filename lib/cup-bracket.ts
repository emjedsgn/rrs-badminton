import type { CupMatch, CupRoundScore, CupTeam } from "./types";

export function cupStageName(round: string) {
  return round === "Perempat Final" ? "Group Stage" : round;
}

export function isCupGroupStage(match: CupMatch) {
  return cupStageName(match.round) === "Group Stage";
}

export function cupRoundLayout(cupMatches: CupMatch[]) {
  const rounds = new Map<string, CupMatch[]>();
  for (const match of cupMatches) {
    const stage = cupStageName(match.round);
    const round = rounds.get(stage) ?? [];
    round.push(match);
    rounds.set(stage, round);
  }
  const matchLabels = new Map([...rounds].flatMap(([round, matches]) =>
    matches.map((match, index) => [match.id, matches.length === 1 ? round : `${round === "Group Stage" ? "Game" : round} ${index + 1}`] as const),
  ));
  return { rounds, matchLabels };
}

export function createKnockout(teams: CupTeam[]): CupMatch[] {
  if (teams.length < 2) return [];

  const size = 2 ** Math.ceil(Math.log2(teams.length));
  const firstRoundCount = size / 2;
  const byeCount = size - teams.length;
  const matches: CupMatch[] = [];
  let previous: CupMatch[] = [];

  for (let count = firstRoundCount; count >= 1; count /= 2) {
    const round = count === 1 ? "Final" : count === 2 ? "Semifinal" : count === 4 ? "Group Stage" : `Babak ${count * 2} Besar`;
    const firstRound = count === firstRoundCount;
    const current = Array.from({ length: count }, (_, index): CupMatch => {
      const teamIndex = index < byeCount ? index : 2 * index - byeCount;
      return {
        id: `knockout-${count}-${index + 1}`,
        round,
        homeId: firstRound ? teams[teamIndex].id : "",
        awayId: firstRound && index >= byeCount ? teams[teamIndex + 1].id : "",
        homeFrom: previous[index * 2]?.id,
        awayFrom: previous[index * 2 + 1]?.id,
        score: "",
      };
    });
    matches.push(...current);
    previous = current;
  }

  return matches;
}

export function resolveCupMatches(matches: CupMatch[], knockout = false) {
  const resolved = new Map<string, { homeId: string; awayId: string; winnerId: string }>();

  for (const match of matches) {
    const homeId = match.homeFrom ? resolved.get(match.homeFrom)?.winnerId ?? "" : match.homeId;
    const awayId = match.awayFrom ? resolved.get(match.awayFrom)?.winnerId ?? "" : match.awayId;
    const automaticWinner = knockout && !match.homeFrom && !match.awayFrom && Boolean(homeId) !== Boolean(awayId)
      ? homeId || awayId
      : "";
    const selectedWinner = homeId && awayId && (match.winnerId === homeId || match.winnerId === awayId)
      ? match.winnerId
      : "";
    resolved.set(match.id, { homeId, awayId, winnerId: automaticWinner || selectedWinner });
  }

  return resolved;
}

export function updateCupMatch(matches: CupMatch[], id: string, changes: Partial<CupMatch>, knockout = false) {
  const previous = resolveCupMatches(matches, knockout);
  const winners = new Map<string, string>();
  return matches.map((match) => {
    const next = match.id === id ? { ...match, ...changes } : match;
    const homeId = next.homeFrom ? winners.get(next.homeFrom) ?? "" : next.homeId;
    const awayId = next.awayFrom ? winners.get(next.awayFrom) ?? "" : next.awayId;
    const before = previous.get(match.id);
    const changedTeams = before?.homeId !== homeId || before?.awayId !== awayId;
    const updated = changedTeams ? { ...next, winnerId: undefined, roundScores: undefined, activeRound: undefined, score: "" } : next;
    const isBye = knockout && !next.homeFrom && !next.awayFrom && Boolean(homeId) !== Boolean(awayId);
    const validWinner = homeId && awayId && (updated.winnerId === homeId || updated.winnerId === awayId) ? updated.winnerId : "";
    winners.set(next.id, isBye ? homeId || awayId : validWinner);
    return updated;
  });
}

export function cupRoundWinner(round: CupRoundScore): "home" | "away" | null {
  const leader = round.home === round.away ? null : round.home > round.away ? "home" : "away";
  // Older round scores were finalized automatically when saved.
  return round.winner === undefined || round.winner === leader ? leader : null;
}

export function getCupRoundScore(match: CupMatch, round: number): CupRoundScore {
  const rounds = match.roundScores ?? [];
  const saved = rounds.find((item) => item.round === round);
  if (saved) return saved;
  const legacy = round === 1 && rounds.length === 0 ? /^(\d+)\s*[-–—:]\s*(\d+)$/.exec(match.score.trim()) : null;
  return { round, home: Number(legacy?.[1] ?? 0), away: Number(legacy?.[2] ?? 0), winner: null };
}

export function recordCupRound(match: CupMatch, result: CupRoundScore, homeId: string, awayId: string) {
  const groupStage = isCupGroupStage(match);
  const winsRequired = groupStage ? 1 : 2;
  const rounds = [...(match.roundScores ?? []).filter((item) => item.round !== result.round), result]
    .filter((item) => !groupStage || item.round === 1)
    .sort((a, b) => a.round - b.round);
  let homeWins = 0;
  let awayWins = 0;
  const roundScores: CupRoundScore[] = [];

  for (const round of rounds) {
    roundScores.push(round);
    const winner = cupRoundWinner(round);
    if (winner === "home") homeWins += 1;
    if (winner === "away") awayWins += 1;
    if (homeWins === winsRequired || awayWins === winsRequired) break;
  }

  return {
    roundScores,
    activeRound: roundScores.some((round) => round.round === result.round) ? result.round : roundScores.at(-1)?.round,
    score: `${homeWins}–${awayWins}`,
    winnerId: homeWins === winsRequired ? homeId : awayWins === winsRequired ? awayId : undefined,
  };
}
