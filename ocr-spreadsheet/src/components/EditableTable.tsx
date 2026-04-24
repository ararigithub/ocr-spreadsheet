"use client";

import { useState, useCallback } from "react";

interface EditableTableProps {
  initialData: string[][];
  onExport: (headers: string[], data: number[][]) => void;
  exporting: boolean;
}

export default function EditableTable({
  initialData,
  onExport,
  exporting,
}: EditableTableProps) {
  const [data, setData] = useState<string[][]>(initialData);

  const headers = data[0] || [];
  const rows = data.slice(1);

  const updateCell = useCallback(
    (rowIndex: number, colIndex: number, value: string) => {
      setData((prev) => {
        const next = prev.map((row) => [...row]);
        // rowIndex 0 = header row in data array is index 0,
        // but here rowIndex is for display rows (data rows start at index 1)
        next[rowIndex][colIndex] = value;
        return next;
      });
    },
    []
  );

  const parseNum = (val: string): number => {
    const n = parseInt(val, 10);
    return isNaN(n) ? 0 : n;
  };

  // Calculate row sums (excluding header)
  const rowSums = rows.map((row) => row.reduce((sum, v) => sum + parseNum(v), 0));

  // Calculate column sums (excluding header)
  const colSums = headers.map((_, colIndex) =>
    rows.reduce((sum, row) => sum + parseNum(row[colIndex] || "0"), 0)
  );

  const handleExport = () => {
    const numericRows = rows.map((row) => row.map(parseNum));
    onExport(headers, numericRows);
  };

  return (
    <div className="flex flex-col gap-4 w-full">
      <div className="overflow-x-auto -mx-4 px-4">
        <table className="min-w-full border-collapse text-sm">
          <thead>
            <tr>
              {headers.map((header, colIdx) => (
                <th key={colIdx} className="p-0">
                  <input
                    type="text"
                    value={header}
                    onChange={(e) => updateCell(0, colIdx, e.target.value)}
                    className="w-full min-w-[4rem] px-2 py-2 bg-blue-50 border border-gray-300 font-semibold text-center"
                  />
                </th>
              ))}
              <th className="px-2 py-2 bg-blue-100 border border-gray-300 font-semibold text-center min-w-[4rem]">
                横計
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, rowIdx) => (
              <tr key={rowIdx}>
                {row.map((cell, colIdx) => (
                  <td key={colIdx} className="p-0">
                    <input
                      type="text"
                      inputMode="numeric"
                      value={cell}
                      onChange={(e) =>
                        updateCell(rowIdx + 1, colIdx, e.target.value)
                      }
                      className="w-full min-w-[4rem] px-2 py-2 border border-gray-300 text-center"
                    />
                  </td>
                ))}
                <td className="px-2 py-2 bg-gray-50 border border-gray-300 text-center font-medium">
                  {rowSums[rowIdx]}
                </td>
              </tr>
            ))}
            {/* Column sums row */}
            <tr>
              {colSums.map((sum, colIdx) => (
                <td
                  key={colIdx}
                  className="px-2 py-2 bg-gray-50 border border-gray-300 text-center font-medium"
                >
                  {sum}
                </td>
              ))}
              <td className="px-2 py-2 bg-gray-100 border border-gray-300"></td>
            </tr>
          </tbody>
        </table>
      </div>

      <button
        onClick={handleExport}
        disabled={exporting}
        className="w-full px-6 py-3 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {exporting ? "出力中..." : "スプレッドシートに出力"}
      </button>
    </div>
  );
}
