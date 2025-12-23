// components/ImportSplitButton.tsx
import { useState, useRef, useEffect } from "react";

type ImportType = "json" | "csv";

type Props = {
  onImportJSON: (file: File) => void;
  onImportCSV: (file: File) => void;
};

const ImportSplitButton = ({ onImportJSON, onImportCSV }: Props) => {
  const [open, setOpen] = useState(false);
  const [importType, setImportType] = useState<ImportType>("json");
  const ref = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleFileSelect = (file: File) => {
    if (importType === "json") {
      onImportJSON(file);
    } else {
      onImportCSV(file);
    }
  };

  const selectType = (type: ImportType) => {
    setImportType(type);
    setOpen(false);
  };

  return (
    <div ref={ref} className="relative inline-flex  items-center justify-center">
      {/* Main button */}
      <label className="cursor-pointer">
        <input type="file" accept={importType === "json" ? ".json" : ".csv"} hidden onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleFileSelect(file);
          }}  />
        <div className="px-4 py-2 bg-purple-600 text-white rounded-l hover:bg-purple-700">
          Import as {importType.toUpperCase()}
        </div>
      </label>

      {/* Dropdown toggle */}
      <button  onClick={() => setOpen((prev) => !prev)}  className="px-2 py-2 bg-purple-700 text-white rounded-r hover:bg-purple-800" >  ▼</button>

      {/* Dropdown */}
      {open && (
        <div className="absolute right-0 mt-2 w-60 bg-white border rounded shadow-lg z-10">
          <button onClick={() => selectType("json")} className="block w-full text-left px-4 py-2 hover:bg-gray-100">
            Import as JSON
          </button>
          <button  onClick={() => selectType("csv")}  className="block w-full text-left px-4 py-2 hover:bg-gray-100">
            Import as CSV
          </button>
        </div>
      )}
    </div>
  );
};

export default ImportSplitButton;
