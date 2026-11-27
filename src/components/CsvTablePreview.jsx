import React, { useState, useMemo } from 'react';
import { FileSpreadsheet, Search, Filter, Download, Copy, Check } from 'lucide-react';

export default function CsvTablePreview({
  originalGrid = [],
  sanitizedGrid = [],
  modifiedCellCoords = new Set(),
  onDownloadCsv,
  onCopyCsv,
  redactionMode,
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [showOnlyModified, setShowOnlyModified] = useState(false);
  const [copied, setCopied] = useState(false);

  const headers = originalGrid.length > 0 ? originalGrid[0] : [];
  const origDataRows = originalGrid.length > 1 ? originalGrid.slice(1) : [];
  const sanitizedDataRows = sanitizedGrid.length > 1 ? sanitizedGrid.slice(1) : [];

  const filteredRows = useMemo(() => {
    const list = [];
    for (let r = 0; r < sanitizedDataRows.length; r++) {
      const origRow = origDataRows[r] || [];
      const sanitRow = sanitizedDataRows[r] || [];
      const rowIdxInGrid = r + 1;

      const hasModifiedCell = sanitRow.some((_, c) =>
        modifiedCellCoords.has(`${rowIdxInGrid}:${c}`)
      );

      if (showOnlyModified && !hasModifiedCell) {
        continue;
      }

      if (searchTerm) {
        const term = searchTerm.toLowerCase();
        const matches =
          sanitRow.some((c) => String(c).toLowerCase().includes(term)) ||
          origRow.some((c) => String(c).toLowerCase().includes(term));
        if (!matches) continue;
      }

      list.push({
        rowIndex: rowIdxInGrid,
        origRow,
        sanitRow,
        hasModifiedCell,
      });
    }
    return list;
  }, [sanitizedDataRows, origDataRows, modifiedCellCoords, searchTerm, showOnlyModified]);

  const handleCopy = () => {
    onCopyCsv();
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="daylight-card overflow-hidden flex flex-col h-[calc(100vh-250px)] min-h-[520px]">
      <div className="h-11 flex flex-wrap items-center justify-between gap-3 px-4 bg-slate-50 border-b border-slate-200 shrink-0">
        <div className="flex items-center gap-2">
          <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
          <h3 className="text-xs font-mono font-semibold uppercase tracking-wider text-slate-800">
            CSV Table Inspector
          </h3>
          <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200 text-[10px] font-mono font-semibold">
            {sanitizedDataRows.length} Rows • {headers.length} Cols
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-3 h-3 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Filter cells..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-7 pr-2.5 py-1 bg-white border border-slate-200 rounded-md text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-slate-400 w-36 font-mono"
            />
          </div>

          <button
            onClick={() => setShowOnlyModified(!showOnlyModified)}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-mono transition-all cursor-pointer ${
              showOnlyModified
                ? 'bg-slate-900 text-white font-semibold'
                : 'bg-white text-slate-700 hover:text-slate-900 border border-slate-200'
            }`}
          >
            <Filter className="w-3 h-3" />
            <span>Sanitized Only</span>
          </button>

          <button
            onClick={handleCopy}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white hover:bg-slate-50 border border-slate-200 text-xs text-slate-700 font-medium transition-colors cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-slate-500" />
                <span>Copy</span>
              </>
            )}
          </button>

          <button
            onClick={onDownloadCsv}
            className="flex items-center gap-1.5 px-3 py-1 rounded-md bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download Sanitized (.csv)</span>
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-auto bg-white font-mono text-[13px]">
        {headers.length === 0 ? (
          <div className="h-full flex items-center justify-center text-slate-400 italic font-sans text-xs">
            No CSV data to display.
          </div>
        ) : (
          <table className="w-full border-collapse text-left">
            <thead className="bg-slate-50 sticky top-0 z-20 border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-3 text-[11px] font-semibold text-slate-500 border-r border-slate-200 w-12 text-center font-sans">
                  Row
                </th>
                {headers.map((h, i) => (
                  <th
                    key={i}
                    className="py-2.5 px-3 text-[11px] font-semibold text-slate-700 border-r border-slate-200 whitespace-nowrap font-sans"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredRows.length === 0 ? (
                <tr>
                  <td colSpan={headers.length + 1} className="py-8 text-center text-slate-400 font-sans text-xs">
                    No rows match the search filter.
                  </td>
                </tr>
              ) : (
                filteredRows.map(({ rowIndex, origRow, sanitRow, hasModifiedCell }) => (
                  <tr
                    key={rowIndex}
                    className={`hover:bg-slate-50 transition-colors ${
                      hasModifiedCell ? 'bg-emerald-50/20' : ''
                    }`}
                  >
                    <td className="py-2 px-3 text-slate-400 border-r border-slate-100 text-center text-[11px]">
                      {rowIndex}
                    </td>

                    {sanitRow.map((sanitVal, colIndex) => {
                      const isCellModified = modifiedCellCoords.has(`${rowIndex}:${colIndex}`);
                      const origVal = origRow[colIndex];

                      return (
                        <td
                          key={colIndex}
                          className="py-2 px-3 border-r border-slate-100 max-w-xs truncate relative group"
                        >
                          {isCellModified ? (
                            <span className="inline-block px-1.5 py-0.5 rounded font-medium text-[12px] bg-emerald-50 text-emerald-800 border border-emerald-200">
                              {sanitVal}
                            </span>
                          ) : (
                            <span className="text-slate-700">{sanitVal}</span>
                          )}

                          {isCellModified && (
                            <div className="invisible group-hover:visible opacity-0 group-hover:opacity-100 transition-opacity absolute bottom-full left-4 mb-1.5 z-40 p-2.5 rounded-lg bg-white border border-slate-200 shadow-xl text-[11px] whitespace-normal w-64 pointer-events-none">
                              <div className="text-[10px] text-slate-400 uppercase font-sans mb-0.5">
                                Original Value:
                              </div>
                              <div className="text-red-700 font-mono line-through break-all mb-1">
                                {origVal}
                              </div>
                              <div className="text-[10px] text-slate-400 uppercase font-sans mb-0.5">
                                Clean Sanitized:
                              </div>
                              <div className="text-emerald-800 font-mono font-bold break-all">
                                {sanitVal}
                              </div>
                            </div>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
