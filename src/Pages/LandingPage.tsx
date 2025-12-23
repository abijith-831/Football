import { useState, useEffect } from "react";
import RatingTable from "../Components/RatingTable";
import Bracket from "../Components/Bracket";
import HistoryModal from "../Components/HistoryModal";
// import { generateDummyTeams } from "../data/generateDummyTeams";
import { generateMatches } from "../data/matchGenarator";
import ExportSplitButton from "../Components/SplitButton/ExportSplitButton";

import type { Team } from "../models/teams";
import type { Round } from "../models/round";

const LandingPage = () => {
  const [teams, setTeams] = useState<Team[]>([])
  const [rounds, setRounds] = useState<Round[]>([])
  const [showHistory, setShowHistory] = useState(false)

  useEffect(() => {
  const storedTeams = localStorage.getItem("teams");
  if (!storedTeams) return;

  const parsedTeams = JSON.parse(storedTeams);
    setTeams(parsedTeams);


    if (parsedTeams.length > 1) {
      setRounds([
        {
          roundNumber: 1,
          teams: parsedTeams,
          matches: generateMatches(parsedTeams, 1),
        },
      ]);
    }
  }, []);

  // console.log('eass',teams);
  

  

  return (
    <div className="p-6 bg-cover bg-fixed" style={{ backgroundImage: "url('bg/bg-league.jpg')"  }}>
      <div className="relative flex items-center mb-6 px-6">
        <h1 className="text-2xl font-bold absolute left-1/2 transform -translate-x-1/2 text-neutral-200">
          Cloudwick Premier League
        </h1>

       <div className="ml-auto flex gap-6">
          <ExportSplitButton rounds={rounds} teams={teams} />
          <button onClick={() => setShowHistory(true)} className="px-4 py-2 bg-gray-400 hover:bg-gray-600 text-white ">
            View History
          </button>
        </div>
      </div>

      <RatingTable teams={teams} />

      <Bracket teams={teams} setTeams={setTeams} rounds={rounds} setRounds={setRounds}/>

      {showHistory && (
        <HistoryModal  rounds={rounds}  teams={teams}  onClose={() => setShowHistory(false)}/>
      )}
    </div>
  );
};

export default LandingPage;
