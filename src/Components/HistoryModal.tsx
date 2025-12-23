import type { Round } from "../models/round";
import type { Team } from "../models/teams";

type Props = {
  rounds: Round[];
  teams: Team[];
  onClose: () => void;
};

const HistoryModal = ({ rounds, teams, onClose }: Props) => {
  const getTeamName = (id?: string | null) =>
  id ? teams.find((t) => t.id === id)?.name || "—" : "—";


  return (
    <div className="fixed inset-0 bg-black/10 backdrop-blur-md bg-opacity-40 flex justify-center items-center z-50">
      <div className="bg-white w-[600px] max-h-[80vh] overflow-y-auto  p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">Match History</h2>
          <button
            onClick={onClose}
            className="text-red-600 font-bold"
          >
            ✕
          </button>
        </div>

        {rounds.map((round) => (
          <div key={round.roundNumber} className="mb-6">
            <h3 className="font-semibold mb-2">
              Round {round.roundNumber}
            </h3>

            {round.matches.map((match) => (
              <div
                key={match.matchId}
                className="border p-3 rounded mb-2 text-sm"
              >
                <p>
                  {getTeamName(match.homeTeamId)}{" "}
                  {match.homeScore !== null &&
                    `(${match.homeScore})`}
                  {" vs "}
                  {match.awayTeamId
                    ? getTeamName(match.awayTeamId)
                    : "BYE"}
                  {match.awayScore !== null &&
                    ` (${match.awayScore})`}
                </p>

                <p className="text-green-600 font-semibold">
                  Winner: {getTeamName(match.winnerId)}
                </p>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};

export default HistoryModal;
