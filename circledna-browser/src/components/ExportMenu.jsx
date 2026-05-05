import { useState } from 'react';
import { exportCSV, exportJSON, exportPrint } from '../utils/export';

export default function ExportMenu({ records }) {
  const [open, setOpen] = useState(false);

  if (records.length === 0) return null;

  const options = [
    { label: 'Export as CSV', icon: '📊', action: () => exportCSV(records) },
    { label: 'Export as JSON', icon: '{ }', action: () => exportJSON(records) },
    { label: 'Print / PDF View', icon: '🖨️', action: () => exportPrint(records) },
  ];

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="px-4 py-2 bg-white text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium flex items-center gap-2"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
        Export ({records.length.toLocaleString()})
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute right-0 mt-1 w-48 bg-white border border-gray-200 rounded-lg shadow-lg z-20 py-1">
            {options.map(opt => (
              <button
                key={opt.label}
                className="w-full px-4 py-2.5 text-sm text-left text-gray-700 hover:bg-teal-50 hover:text-teal-700 flex items-center gap-2 transition-colors"
                onClick={() => { opt.action(); setOpen(false); }}
              >
                <span className="text-base">{opt.icon}</span>
                {opt.label}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
