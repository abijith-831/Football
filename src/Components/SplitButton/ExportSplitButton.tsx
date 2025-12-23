import { useState, useRef, useEffect } from "react";
import type { Round } from "../../models/round";
import type { Team } from "../../models/teams";

type ExportType = "json" | "csv";

type Props = {
  rounds: Round[];
  teams: Team[];
};

const ExportSplitButton = ({rounds , teams}: Props) => {
  const [open, setOpen] = useState(false);
  const [exportType, setExportType] = useState<ExportType>("json");
  const ref = useRef<HTMLDivElement>(null);

  const downloadFile = (content: string, fileName: string, type: string) => {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  a.click();

  URL.revokeObjectURL(url);
};


const exportJSON = () => {
  const data = {
    exportedAt: new Date().toISOString(),
    rounds,
  };

  downloadFile(
    JSON.stringify(data, null, 2),
    "tournament-data.json",
    "application/json"
  );
};

const exportCSV = () => {
  const headers = [
    "round",
    "matchId",
    "homeTeam",
    "awayTeam",
    "homeScore",
    "awayScore",
    "winner",
  ];

  const rows: string[] = [];

  rounds.forEach(round => {
    round.matches.forEach(match => {
      const home = teams.find(t => t.id === match.homeTeamId)?.name || "";
      const away = teams.find(t => t.id === match.awayTeamId)?.name || "BYE";
      const winner = teams.find(t => t.id === match.winnerId)?.name || "";

      rows.push(
        [
          round.roundNumber,
          match.matchId,
          home,
          away,
          match.homeScore ?? "",
          match.awayScore ?? "",
          winner,
        ].join(",")
      );
    });
  });

  const csvContent = [headers.join(","), ...rows].join("\n");

  downloadFile(csvContent, "tournament-data.csv", "text/csv");
};


  // close dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleExport = () => {
  if (exportType === "json") {
    exportJSON();
  } else {
    exportCSV();
  }
};


  const selectType = (type: ExportType) => {
    setExportType(type);
    setOpen(false);
  };

  return (
    <div ref={ref} className="relative inline-flex">
      {/* Main button */}
      <button onClick={handleExport} className="px-4 py-2 bg-green-600 text-white hover:bg-green-700">
        Export as {exportType.toUpperCase()}
      </button>

      {/* Dropdown toggle */}
      <button  onClick={() => setOpen(prev => !prev)}  className="px-2 py-2 bg-green-700 text-white  hover:bg-green-800" >
        ▼
      </button>

      {/* Dropdown */}
      {open && (
        <div className="absolute right-0 mt-2 w-36 bg-white border  shadow-lg z-10">
          <button onClick={() => selectType("json")} className="block w-full text-left px-4 py-2 hover:bg-gray-100" >
            Export as JSON
          </button>
          <button  onClick={() => selectType("csv")}  className="block w-full text-left px-4 py-2 hover:bg-gray-100">
            Export as CSV
          </button>
        </div>
      )}
    </div>
  );
};

export default ExportSplitButton;
