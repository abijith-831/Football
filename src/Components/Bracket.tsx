import { useEffect, useState } from "react";
import { generateMatches } from "../data/matchGenarator";
import { getWinner } from "../data/getWinner";
import { getWinnersFromRound } from "../data/getWinnersFromRound";
import { updateTeamsAfterMatch } from "../data/updateTeamsFromMatch";
import FixtureConnectorTop from "./FixtureConnector/FixtureConnectorTop";

import TeamModal from "./TeamModal";

import type { Team } from "../models/teams";
import type { Round } from "../models/round";
import type { Match } from "../models/match";

type BracketProps = {
  teams: Team[];
  setTeams: React.Dispatch<React.SetStateAction<Team[]>>;
  rounds: Round[];
  setRounds: React.Dispatch<React.SetStateAction<Round[]>>;
};

const Bracket = ({ teams, setTeams, rounds, setRounds }: BracketProps) => {
  const [selectedTeam, setSelectedTeam] = useState<Team | null>(null);
  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  /* -------------------- SCORE SUBMIT -------------------- */
const handleSubmitScore = (
  matchId: string,
  teamId: string,
  goals: number
) => {
  let completedMatch: Match | null = null;

  setRounds((prevRounds) =>
    prevRounds.map((round) => ({
      ...round,
      matches: round.matches.map((match) => {
        if (match.matchId !== matchId) return match;

        const updatedMatch: Match = {
          ...match,
          homeScore:
            match.homeTeamId === teamId ? goals : match.homeScore,
          awayScore:
            match.awayTeamId === teamId ? goals : match.awayScore,
        };

        // ✅ Once both scores are available
        if (
          updatedMatch.homeScore !== null &&
          updatedMatch.awayScore !== null
        ) {
          const winnerId = getWinner(updatedMatch);
          const isDraw =
            updatedMatch.homeScore === updatedMatch.awayScore;

          completedMatch = {
            ...updatedMatch,
            winnerId,
            isDraw, // ✅ SET DRAW FLAG
          };

          return completedMatch;
        }

        return updatedMatch;
      }),
    }))
  );

  if (completedMatch !== null) {
    const match = completedMatch; // ✅ narrowed to Match
    setTeams((prev) => updateTeamsAfterMatch(prev, match));
  }

};

const handleRematch = (matchId: string) => {
  setRounds(prevRounds =>
    prevRounds.map(round => ({
      ...round,
      matches: round.matches.map(match => {
        if (match.matchId !== matchId) return match;

        return {
          ...match,
          homeScore: null,
          awayScore: null,
          winnerId: null,
          isDraw: false,
        };
      }),
    }))
  );
};



  /* -------------------- AUTO CREATE NEXT ROUND -------------------- */
  useEffect(() => {
    if (rounds.length === 0) return;

    const lastRound = rounds[rounds.length - 1];

    const allCompleted = lastRound.matches.every((m) => m.winnerId !== null);
    if (!allCompleted) return;

    const nextRoundExists = rounds.some(
      (r) => r.roundNumber === lastRound.roundNumber + 1
    );
    if (nextRoundExists) return;

    const winnerTeams = getWinnersFromRound(lastRound, teams);
    if (winnerTeams.length <= 1) return;

    const nextRound: Round = {
      roundNumber: lastRound.roundNumber + 1,
      teams: winnerTeams,
      matches: generateMatches(winnerTeams, lastRound.roundNumber + 1),
    };

    setRounds((prev) => [...prev, nextRound]);
  }, [rounds, teams, setRounds]);

  console.log('rrrrr',rounds);
  

  /* -------------------- UI -------------------- */
  return (
    <div className="p-6">
      <h1 className="text-3xl text-neutral-200 font-bold mb-6 text-center">Tournament Bracket</h1>

      <div className="flex gap-20 overflow-x-auto bg-black/70  py-6 px-12">
        {rounds.map((round) => (
          <div key={round.roundNumber} className="flex flex-col gap-10 min-w-[320px] h-full" >
            <h2 className="text-lg font-semibold text-center text-neutral-200">
              Round {round.roundNumber}
            </h2>

            <div className="flex flex-col justify-center items-center gap-10 flex-1">  
            {round.matches.map((match) => {
              const homeTeam = teams.find((t) => t.id === match.homeTeamId);
              const awayTeam = match.awayTeamId
                ? teams.find((t) => t.id === match.awayTeamId)
                : null;
              const winner = teams.find((t) => t.id === match.winnerId);

            const isCompleted =
              match.homeScore !== null && match.awayScore !== null;

            const isDraw =
              isCompleted && match.homeScore === match.awayScore;

            const homeWon =
              isCompleted &&
              !isDraw &&
              match.homeScore! > match.awayScore!;

            const awayWon =
              isCompleted &&
              !isDraw &&
              match.awayScore! > match.homeScore!;

            const isMatchOver =
              match.isBye || (match.homeScore !== null && match.awayScore !== null);

            




              return (
                <div key={match.matchId}  className="grid grid-cols-[220px_60px_260px] gap-10 items-center">
                  {/* LEFT SIDE: MATCH */}
                  <div className="flex flex-col items-center gap-2 ">
                    {/* HOME TEAM */}
                   <div  className={` text-neutral-800 bg-white/70 border-2 transition-all  duration-300 p-3 shadow text-center w-full cursor-pointer font-semibold
                        ${
                          !isCompleted
                            ? "border-neutral-300 bg-white/70 hover:bg-white/30 hover:backdrop-blur-xl hover:scale-103"
                            : isDraw
                            ? " border-blue-400"
                            : homeWon
                            ? " border-green-400"
                            : " border-red-400"
                        } `}
                      onClick={() => {
                        if (homeTeam) {
                          setSelectedTeam(homeTeam);
                          setSelectedMatch(match);
                          setIsModalOpen(true);
                        }
                      }}  >
                      {homeTeam?.name}
                      {match.homeScore !== null && ` (${match.homeScore})`}
                    </div>


                    {/* VS */}
                    <div className="text-neutral-100 font-bold">VS</div>

                    {/* AWAY TEAM */}
                    <div className={`border-2  text-neutral-800 bg-white/70 transition-all duration-300 p-3 shadow text-center w-full cursor-pointer font-semibold
                        ${
                          !isCompleted
                            ? "border-neutral-300 hover:bg-white/30 hover:backdrop-blur-xl hover:scale-103"
                            : isDraw
                            ? " border-blue-400"
                            : awayWon
                            ? " border-green-400"
                            : " border-red-400"
                        } `}
                      onClick={() => {
                        if (awayTeam) {
                          setSelectedTeam(awayTeam);
                          setSelectedMatch(match);
                          setIsModalOpen(true);
                        }
                      }}  >
                      {awayTeam ? awayTeam.name : "BYE"}
                      {match.awayScore !== null && ` (${match.awayScore})`}
                    </div>

                  </div>
                  <FixtureConnectorTop />

                  {/* RIGHT SIDE: WINNER */}
                  {isMatchOver &&(
                      <div className="border text-neutral-200 transition-all duration-300 p-3 shadow text-center w-full cursor-pointer bg-white/70 font-semibold hover:bg-white/30 hover:backdrop-blur-xl hover:scale-103">
                       

                        {match.isDraw ? (
                          <>
                            <p className="font-bold text-orange-600">DRAW</p>
                            <button
                              onClick={() => handleRematch(match.matchId)}
                              className="mt-2 cursor-pointer text-sm text-blue-600 "
                            >
                              Rematch
                            </button>
                          </>
                        ) : (
                          <p className="font-bold text-green-600">
                            {winner ? winner.name : "—"}
                          </p>
                        )}
                      </div>
                    )}
                </div>
              );
            })}
            </div>
          </div>
        ))}
      </div>

      {/* TEAM MODAL */}
      {selectedTeam && selectedMatch && (
        <TeamModal
          team={selectedTeam}
          match={selectedMatch}
          teams={teams} 
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSubmit={handleSubmitScore}
        />
      )}
    </div>
  );
};

export default Bracket;
