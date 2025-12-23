import { v4 as uuid } from "uuid";
import type { Team } from "../models/teams";
import type { Match } from "../models/match";

export const generateMatches = (
  teams: Team[],
  roundNumber: number
): Match[] => {
  const matches: Match[] = [];

  // 1️⃣ Sort teams by rating (HIGH → LOW)
  const sorted = [...teams].sort((a, b) => b.rating - a.rating);

  /* ===========================
     🔴 SPECIAL CASE: 3 TEAMS
     =========================== */
  if (sorted.length === 3) {
    const high = sorted[0];
    const mid = sorted[1];
    const low = sorted[2];

    // mid vs low
    matches.push({
      matchId: uuid(),
      round: roundNumber,
      homeTeamId: mid.id,
      awayTeamId: low.id,
      homeScore: null,
      awayScore: null,
      isBye: false,
      winnerId: null,
    });

    // high gets BYE
    matches.push({
      matchId: uuid(),
      round: roundNumber,
      homeTeamId: high.id,
      awayTeamId: null,
      homeScore: null,
      awayScore: null,
      isBye: true,
      winnerId: high.id,
    });

    return matches;
  }

  /* ===========================
     🟢 NORMAL LOGIC (4+ teams)
     =========================== */

  let byeTeam: Team | null = null;

  // If odd → LOWEST-rated team gets BYE
  if (sorted.length % 2 !== 0) {
    byeTeam = sorted.pop()!;
  }

  // Pair remaining teams
  for (let i = 0; i < sorted.length; i += 2) {
    matches.push({
      matchId: uuid(),
      round: roundNumber,
      homeTeamId: sorted[i].id,
      awayTeamId: sorted[i + 1].id,
      homeScore: null,
      awayScore: null,
      isBye: false,
      winnerId: null,
    });
  }

  // Add BYE match
  if (byeTeam) {
    matches.push({
      matchId: uuid(),
      round: roundNumber,
      homeTeamId: byeTeam.id,
      awayTeamId: null,
      homeScore: null,
      awayScore: null,
      isBye: true,
      winnerId: byeTeam.id,
    });
  }

  return matches;
};
