import React, { useState, useRef, useEffect } from "react";
import type { Team } from "../models/teams";

type ExportType = "json" | "csv";

type Props = {
  team: Team;
};

const ExportSingleTeam = ({ team }: Props) => {
  const [open, setOpen] = useState(false);
  const [exportType, setExportType] = useState<ExportType>("json");
  const ref = useRef<HTMLDivElement>(null);

  /* ---------- OUTSIDE CLICK CLOSE ---------- */
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  /* ---------- EXPORT HANDLER ---------- */
  const handleExport = () => {
    exportType === "json" ? exportJSON() : exportCSV();
  };

  /* ---------- JSON EXPORT ---------- */
  const exportJSON = () => {
    const blob = new Blob(
      [JSON.stringify(team, null, 2)],
      { type: "application/json" }
    );
    download(blob, `${team.name}-data.json`);
  };

  /* ---------- CSV EXPORT ---------- */
  const exportCSV = () => {
    const headers = [
      "Team Name",
      "Rating",
      "Played",
      "Won",
      "Lost",
      "Drawn",
      "Goal Points",
    ];

    const row = [
      team.name,
      team.rating,
      team.played,
      team.won,
      team.lost,
      team.drawn,
      team.goal_points,
    ];

    const csv =
      headers.join(",") + "\n" +
      row.join(",");

    const blob = new Blob([csv], { type: "text/csv" });
    download(blob, `${team.name}-data.csv`);
  };

  /* ---------- COMMON DOWNLOAD ---------- */
  const download = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div ref={ref} className="relative inline-flex mt-4">
      {/* MAIN BUTTON */}
      <button
        onClick={handleExport}
        className="px-3 py-2 bg-green-600 text-white rounded-l text-sm hover:bg-green-700"
      >
        Export {exportType.toUpperCase()}
      </button>

      {/* DROPDOWN TOGGLE */}
      <button
        onClick={() => setOpen(prev => !prev)}
        className="px-2 py-2 bg-green-700 text-white rounded-r text-sm hover:bg-green-800"
      >
        ▼
      </button>

      {/* DROPDOWN MENU */}
      {open && (
        <div className="absolute right-0 mt-9 w-32 bg-white border rounded shadow-lg z-20">
          <button
            onClick={() => {
              setExportType("json");
              setOpen(false);
            }}
            className="block w-full text-left px-4 py-2 hover:bg-gray-100 text-sm"
          >
            Export JSON
          </button>

          <button
            onClick={() => {
              setExportType("csv");
              setOpen(false);
            }}
            className="block w-full text-left px-4 py-2 hover:bg-gray-100 text-sm"
          >
            Export CSV
          </button>
        </div>
      )}
    </div>
  );
};

export default ExportSingleTeam;
