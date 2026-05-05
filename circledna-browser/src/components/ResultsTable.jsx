import { useState, useMemo } from 'react';

const PAGE_SIZE = 50;

const SHEET_COLORS = {
  'Diet': 'bg-orange-50 text-orange-700',
  'Nutrients': 'bg-green-50 text-green-700',
  'Fitness': 'bg-blue-50 text-blue-700',
  'Skin': 'bg-pink-50 text-pink-700',
  'Well-Being': 'bg-purple-50 text-purple-700',
  'Disease Risk': 'bg-red-50 text-red-700',
  'Cancer 1': 'bg-red-50 text-red-800',
  'Cancer 2': 'bg-red-50 text-red-800',
  'Carrier': 'bg-amber-50 text-amber-700',
  'Drugs': 'bg-indigo-50 text-indigo-700',
  'Ancestry': 'bg-emerald-50 text-emerald-700',
  'Population Health': 'bg-cyan-50 text-cyan-700',
  'Neuropsychiatric': 'bg-violet-50 text-violet-700',
  'Stress & Sleep': 'bg-teal-50 text-teal-700',
};

function getSheetBadge(sheet) {
  return SHEET_COLORS[sheet] || 'bg-gray-50 text-gray-700';
}

export default function ResultsTable({ records, onSelectRecord }) {
  const [page, setPage] = useState(0);
  const [sortField, setSortField] = useState(null);
  const [sortDir, setSortDir] = useState('asc');
  const [expandedRows, setExpandedRows] = useState(new Set());

  // Reset page when records change
  useMemo(() => setPage(0), [records.length]);

  const sorted = useMemo(() => {
    if (!sortField) return records;
    const arr = [...records];
    arr.sort((a, b) => {
      let va = a[sortField], vb = b[sortField];
      if (sortField === 'rowNumber') return sortDir === 'asc' ? va - vb : vb - va;
      va = String(va || '').toLowerCase();
      vb = String(vb || '').toLowerCase();
      return sortDir === 'asc' ? va.localeCompare(vb) : vb.localeCompare(va);
    });
    return arr;
  }, [records, sortField, sortDir]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const pageRecords = sorted.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  const toggleSort = (field) => {
    if (sortField === field) {
      setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDir('asc');
    }
  };

  const SortIcon = ({ field }) => {
    if (sortField !== field) return <span className="text-gray-300 ml-1">&#8645;</span>;
    return <span className="text-teal-600 ml-1">{sortDir === 'asc' ? '&#8593;' : '&#8595;'}</span>;
  };

  const toggleExpand = (idx) => {
    setExpandedRows(prev => {
      const next = new Set(prev);
      next.has(idx) ? next.delete(idx) : next.add(idx);
      return next;
    });
  };

  // Determine max hierarchy depth in current results for column headers
  const maxHier = pageRecords.reduce((max, r) => Math.max(max, r.hierarchyValues.length), 0);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      {/* Table header bar */}
      <div className="flex items-center justify-between px-5 py-3 bg-gray-50 border-b border-gray-200">
        <span className="text-sm text-gray-500">
          Showing {page * PAGE_SIZE + 1}-{Math.min((page + 1) * PAGE_SIZE, sorted.length)} of {sorted.length.toLocaleString()}
        </span>
        <div className="flex items-center gap-2">
          <button
            disabled={page === 0}
            onClick={() => setPage(p => p - 1)}
            className="px-3 py-1 text-sm rounded-lg border border-gray-300 bg-white disabled:opacity-40 hover:bg-gray-50"
          >
            Prev
          </button>
          <span className="text-sm text-gray-600">
            Page {page + 1} / {totalPages}
          </span>
          <button
            disabled={page >= totalPages - 1}
            onClick={() => setPage(p => p + 1)}
            className="px-3 py-1 text-sm rounded-lg border border-gray-300 bg-white disabled:opacity-40 hover:bg-gray-50"
          >
            Next
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200">
              <th className="text-left px-4 py-3 font-medium text-gray-600 cursor-pointer whitespace-nowrap" onClick={() => toggleSort('sheetName')}>
                Sheet <SortIcon field="sheetName" />
              </th>
              <th className="text-left px-4 py-3 font-medium text-gray-600 cursor-pointer whitespace-nowrap w-16" onClick={() => toggleSort('rowNumber')}>
                Row <SortIcon field="rowNumber" />
              </th>
              <th className="text-left px-4 py-3 font-medium text-gray-600 cursor-pointer whitespace-nowrap" onClick={() => toggleSort('key')}>
                Key <SortIcon field="key" />
              </th>
              {Array.from({ length: Math.min(maxHier, 3) }, (_, i) => (
                <th key={i} className="text-left px-4 py-3 font-medium text-gray-600 whitespace-nowrap hidden lg:table-cell">
                  {pageRecords[0]?.hierarchyColumnNames[i] || `Level ${i + 1}`}
                </th>
              ))}
              <th className="text-left px-4 py-3 font-medium text-gray-600 cursor-pointer" onClick={() => toggleSort('enCN')}>
                en-CN <SortIcon field="enCN" />
              </th>
              <th className="px-4 py-3 w-10"></th>
            </tr>
          </thead>
          <tbody>
            {pageRecords.map((r, idx) => {
              const globalIdx = page * PAGE_SIZE + idx;
              const isExpanded = expandedRows.has(globalIdx);
              return (
                <tr
                  key={`${r.sheetName}-${r.rowNumber}`}
                  className="border-b border-gray-100 hover:bg-teal-50/30 cursor-pointer transition-colors"
                  onClick={() => onSelectRecord(r)}
                >
                  <td className="px-4 py-3">
                    <span className={`inline-block px-2 py-0.5 rounded-md text-xs font-medium ${getSheetBadge(r.sheetName)}`}>
                      {r.sheetName}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-500 font-mono text-xs">{r.rowNumber}</td>
                  <td className="px-4 py-3">
                    <code className="text-xs text-teal-700 bg-teal-50 px-2 py-0.5 rounded font-mono break-all">
                      {r.key}
                    </code>
                  </td>
                  {Array.from({ length: Math.min(maxHier, 3) }, (_, i) => (
                    <td key={i} className="px-4 py-3 text-gray-500 text-xs hidden lg:table-cell max-w-[120px] truncate">
                      {r.hierarchyValues[i] || ''}
                    </td>
                  ))}
                  <td className="px-4 py-3 max-w-md">
                    <div
                      className={isExpanded ? 'whitespace-pre-wrap break-words' : 'line-clamp-2 break-words'}
                      onClick={(e) => { e.stopPropagation(); toggleExpand(globalIdx); }}
                    >
                      {r.enCN}
                    </div>
                    {!isExpanded && r.enCN.length > 100 && (
                      <button
                        className="text-xs text-teal-600 mt-1 hover:underline"
                        onClick={(e) => { e.stopPropagation(); toggleExpand(globalIdx); }}
                      >
                        Show more
                      </button>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      className="text-gray-400 hover:text-teal-600"
                      onClick={(e) => { e.stopPropagation(); onSelectRecord(r); }}
                      title="View details"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </button>
                  </td>
                </tr>
              );
            })}
            {pageRecords.length === 0 && (
              <tr>
                <td colSpan={5 + Math.min(maxHier, 3)} className="px-4 py-12 text-center text-gray-400">
                  No results match your filters
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
