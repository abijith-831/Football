import { useState } from "react";
// import { generateDummyTeams } from "../data/generateDummyTeams";
import type { Team } from "../models/teams";
import { generateId } from "../utils/uuid";
import ImportSplitButton from "../Components/ImportSplitButton";

type Props = {
  onStart: () => void;
};

const MAX_TEAMS = 15;
const MIN_TEAMS = 2;

const TeamAddingPage = ({ onStart }: Props) => {
  const [teams, setTeams] = useState<Team[]>([]);
  const [teamName, setTeamName] = useState("");

  /* -------------------- Helpers -------------------- */
  const createTeam = (name: string): Team => ({
    id: generateId(),
    name: name.trim(),
    rating: 1000,
    won: 0,
    lost: 0,
    played: 0,
    drawn: 0,
    goal_points: 0,
    matchHistory: [],
  });

  const saveTeams = (updated: Team[]) => {
    setTeams(updated);
    localStorage.setItem("teams", JSON.stringify(updated));
  };

  /* -------------------- Generate Dummy -------------------- */
  // const handleGenerateTeams = () => {
  //   if (teams.length > 0) {
  //     alert("Clear existing teams before generating dummy teams");
  //     return;
  //   }

  //   const dummyTeams = generateDummyTeams().slice(0, MAX_TEAMS);
  //   saveTeams(dummyTeams);
  // };

  /* -------------------- Add Manual Team -------------------- */
  const handleAddTeam = () => {
    if (!teamName.trim()) return;

    if (teams.length >= MAX_TEAMS) {
      alert(`Maximum ${MAX_TEAMS} teams allowed`);
      return;
    }

    if (teams.some(t => t.name.toLowerCase() === teamName.toLowerCase())) {
      alert("Team already exists");
      return;
    }

    saveTeams([...teams, createTeam(teamName)]);
    setTeamName("");
  };

  /* -------------------- Import Logic -------------------- */
  const importTeams = (names: string[]) => {
    const uniqueNames = Array.from(
      new Set(names.map(n => n.trim()).filter(Boolean))
    );

    if (uniqueNames.length < MIN_TEAMS) {
      alert(`Minimum ${MIN_TEAMS} teams required`);
      return;
    }

    if (uniqueNames.length > MAX_TEAMS) {
      alert(`Maximum ${MAX_TEAMS} teams allowed`);
      return;
    }

    const imported = uniqueNames.map(createTeam);
    saveTeams(imported);
  };

  const handleImportCSV = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const text = reader.result as string;
      const names = text
        .split("\n")
        .map(line => line.trim())
        .filter(line => line && line.toLowerCase() !== "name");

      importTeams(names);
    };
    reader.readAsText(file);
  };

  const handleImportJSON = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result as string);
        const names = data.map((t: any) => t.name).filter(Boolean);
        importTeams(names);
      } catch {
        alert("Invalid JSON file");
      }
    };
    reader.readAsText(file);
  };

  /* -------------------- Start Tournament -------------------- */
  const handleStartTournament = () => {
    if (teams.length < MIN_TEAMS) {
      alert(`Add at least ${MIN_TEAMS} teams`);
      return;
    }

    localStorage.setItem("tournamentStarted", "true");
    onStart();
  };

  /* -------------------- UI -------------------- */
  return (
  <div style={{ backgroundImage: "url('bg/bg-league.jpg')"  }} className="min-h-screen bg-cover   flex items-center justify-center p-4">
    <div className="w-full max-w-lg bg-white/10 backdrop-blur-xl   shadow-lg p-8">
      <h1 className="text-3xl font-bold mb-6 text-center text-gray-800">
        Cloudwick Premier League
      </h1>

      <h1 className="text-2xl font-bold mb-6 text-center text-gray-800">
        Team Setup
      </h1>

      {/* Manual add */}
    <div className="flex flex-col mb-6 space-y-6">
      <label className="block text-md font-bold text-gray-800 mb-1">
        Add Team  
      </label>

      {/* Input */}
      <input  type="text"  value={teamName}  onChange={e => setTeamName(e.target.value)}  placeholder="Enter team name"  disabled={teams.length >= MAX_TEAMS}
        className="w-full border-2 border-gray-600 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 disabled:bg-gray-100 mb-3 font-semibold" />

      {/* Add Button */}
      <button  onClick={handleAddTeam}  disabled={teams.length >= MAX_TEAMS}  className="w-60 px-4 py-2 bg-gray-900 text-white font-semibold hover:bg-gray-700 disabled:bg-gray-400 disabled:cursor-not-allowed mx-auto block my-8" >
        Add
      </button>
    </div>


      {/* Generate dummy */}
      {/* <button
        onClick={handleGenerateTeams}
        disabled={teams.length > 0}
        className="w-full mb-4 px-4 py-3 rounded-lg font-semibold text-white bg-gray-700 hover:bg-gray-800 disabled:bg-gray-400 disabled:cursor-not-allowed"
      >
        Generate Dummy Teams
      </button> */}

      {/* Import */}
      <div className="flex justify-center mb-6">
        <ImportSplitButton  onImportJSON={handleImportJSON}  onImportCSV={handleImportCSV}  />
      </div>


      {/* Count */}
      <p className="text-md text-center mb-4 text-gray-800 mt-8">
        Teams Added: <span className="font-semibold">{teams.length}</span> / {MAX_TEAMS}
      </p>

      {/* Team list          */}
      {teams.length > 0 && (
        <>
          <div className="mb-5 border  p-3 max-h-48 overflow-y-auto bg-gray-50">
            {teams.map((t, i) => (
              <div key={t.id} className="flex items-center gap-2 py-1 text-sm text-gray-700">
                <span className="w-6 text-right text-gray-400">
                  {i + 1}.
                </span>
                <span className="font-medium">{t.name}</span>
              </div>
            ))}
          </div>

          <div className="flex justify-center">
            <button  onClick={handleStartTournament}  className="w-60 px-4 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold">
              Start Tournament
            </button>
          </div>

        </>
      )}

    </div>
  </div>
);

};

export default TeamAddingPage;
