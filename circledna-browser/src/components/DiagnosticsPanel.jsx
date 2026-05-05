import { useState } from 'react';

export default function DiagnosticsPanel({ sheets, ignoredSheets, warnings, fileName }) {
  const [open, setOpen] = useState(false);

  const totalRows = sheets.reduce((sum, s) => sum + s.rowCount, 0);
  const totalReports = new Set(sheets.flatMap(s => s.reportIdentifiers)).size;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      <button
        className="w-full flex items-center justify-between px-5 py-3 hover:bg-gray-50 transition-colors"
        onClick={() => setOpen(!open)}
      >
        <div className="flex items-center gap-3">
          <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
          <span className="text-sm font-medium text-gray-700">Diagnostics</span>
          <span className="text-xs text-gray-400">
            {sheets.length} sheets · {totalRows.toLocaleString()} rows · {totalReports} reports
          </span>
          {warnings.length > 0 && (
            <span className="px-2 py-0.5 bg-amber-100 text-amber-700 text-xs rounded-full font-medium">
              {warnings.length} warnings
            </span>
          )}
        </div>
        <svg className={`w-4 h-4 text-gray-400 transition-transform ${open ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {open && (
        <div className="px-5 pb-5 space-y-4 border-t border-gray-100">
          {/* File info */}
          <div className="mt-4">
            <p className="text-xs font-medium text-gray-500 mb-1">Source File</p>
            <p className="text-sm text-gray-700 font-mono">{fileName}</p>
          </div>

          {/* Parsed sheets */}
          <div>
            <p className="text-xs font-medium text-gray-500 mb-2">Parsed Sheets ({sheets.length})</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {sheets.map(s => (
                <div key={s.sheetName} className="flex items-center justify-between bg-gray-50 rounded-lg px-3 py-2">
                  <span className="text-sm text-gray-700 font-medium">{s.sheetName}</span>
                  <div className="flex items-center gap-3 text-xs text-gray-500">
                    <span>{s.rowCount} rows</span>
                    <span>{s.hierarchyDepth} levels</span>
                    <span>{s.reportIdentifiers.length} reports</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Ignored sheets */}
          <div>
            <p className="text-xs font-medium text-gray-500 mb-2">Ignored Sheets ({ignoredSheets.length})</p>
            <div className="flex flex-wrap gap-2">
              {ignoredSheets.map(name => (
                <span key={name} className="px-3 py-1 bg-gray-100 text-gray-500 rounded-full text-xs">
                  {name}
                </span>
              ))}
            </div>
          </div>

          {/* Warnings */}
          {warnings.length > 0 && (
            <div>
              <p className="text-xs font-medium text-amber-600 mb-2">Warnings ({warnings.length})</p>
              <div className="space-y-1 max-h-40 overflow-y-auto">
                {warnings.map((w, i) => (
                  <div key={i} className="flex gap-2 text-xs bg-amber-50 px-3 py-2 rounded-lg">
                    <span className="text-amber-600 font-medium whitespace-nowrap">{w.sheet}:</span>
                    <span className="text-amber-700">{w.message}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
