import { useState } from 'react';

const REPORT_GROUP_COLORS = {
  'Diet': 'bg-orange-100 text-orange-700',
  'Nutrients': 'bg-green-100 text-green-700',
  'Fitness': 'bg-blue-100 text-blue-700',
  'Skin': 'bg-pink-100 text-pink-700',
  'Well-Being': 'bg-purple-100 text-purple-700',
  'Disease Risk': 'bg-red-100 text-red-700',
  'Cancer 1': 'bg-red-100 text-red-800',
  'Cancer 2': 'bg-red-100 text-red-800',
  'Carrier': 'bg-amber-100 text-amber-700',
  'Drugs': 'bg-indigo-100 text-indigo-700',
  'Ancestry': 'bg-emerald-100 text-emerald-700',
  'Population Health': 'bg-cyan-100 text-cyan-700',
  'Neuropsychiatric': 'bg-violet-100 text-violet-700',
  'Stress & Sleep': 'bg-teal-100 text-teal-700',
  'Physical Traits': 'bg-sky-100 text-sky-700',
  'Personality Traits': 'bg-fuchsia-100 text-fuchsia-700',
  'Behavioural Traits': 'bg-rose-100 text-rose-700',
  'Success Genes': 'bg-yellow-100 text-yellow-700',
  'Music & Dance': 'bg-lime-100 text-lime-700',
  'Pollution': 'bg-stone-100 text-stone-700',
  'Sexuality': 'bg-pink-100 text-pink-600',
  'Shared': 'bg-gray-100 text-gray-700',
  'questionnaire': 'bg-slate-100 text-slate-700',
};

function getChipColor(sheet) {
  return REPORT_GROUP_COLORS[sheet] || 'bg-gray-100 text-gray-700';
}

function SearchableSelect({ value, onChange, options, placeholder, className = '' }) {
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(false);

  const filtered = options.filter(o =>
    o.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className={`relative ${className}`}>
      <div
        className="flex items-center border border-gray-300 rounded-lg bg-white cursor-pointer hover:border-teal-400 transition-colors"
        onClick={() => setOpen(!open)}
      >
        <input
          type="text"
          className="flex-1 px-3 py-2 text-sm bg-transparent outline-none rounded-lg"
          placeholder={value || placeholder}
          value={open ? search : (value || '')}
          onChange={(e) => { setSearch(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
        />
        {value && (
          <button
            className="px-2 text-gray-400 hover:text-gray-600"
            onClick={(e) => { e.stopPropagation(); onChange(''); setSearch(''); }}
          >
            &times;
          </button>
        )}
        <svg className="w-4 h-4 mr-2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </div>
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => { setOpen(false); setSearch(''); }} />
          <div className="absolute z-20 mt-1 w-full bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-y-auto">
            {filtered.length === 0 ? (
              <div className="px-3 py-2 text-sm text-gray-400">No matches</div>
            ) : (
              filtered.map(opt => (
                <div
                  key={opt}
                  className={`px-3 py-2 text-sm cursor-pointer hover:bg-teal-50 ${opt === value ? 'bg-teal-50 text-teal-700 font-medium' : 'text-gray-700'}`}
                  onClick={() => { onChange(opt); setOpen(false); setSearch(''); }}
                >
                  {opt}
                </div>
              ))
            )}
          </div>
        </>
      )}
    </div>
  );
}

export default function FiltersPanel({
  filters,
  setFilters,
  availableSheets,
  availableReports,
  hierarchyColumnNames,
  maxHierarchyDepth,
  hierarchyOptions,
  matchCount,
  totalCount,
}) {
  const activeFilters = [];
  if (filters.selectedSheet) activeFilters.push({ label: `Sheet: ${filters.selectedSheet}`, key: 'selectedSheet' });
  if (filters.selectedReport) activeFilters.push({ label: `Report: ${filters.selectedReport}`, key: 'selectedReport' });
  for (const [lvl, val] of Object.entries(filters.hierarchyFilters || {})) {
    if (val) activeFilters.push({ label: `${hierarchyColumnNames[lvl] || `Level ${lvl}`}: ${val}`, key: `hier-${lvl}` });
  }
  if (filters.keySearch) activeFilters.push({ label: `Key: "${filters.keySearch}"`, key: 'keySearch' });
  if (filters.contentSearch) activeFilters.push({ label: `Content: "${filters.contentSearch}"`, key: 'contentSearch' });

  const removeFilter = (key) => {
    if (key === 'selectedSheet') {
      setFilters(f => ({ ...f, selectedSheet: '', selectedReport: '', hierarchyFilters: {} }));
    } else if (key === 'selectedReport') {
      setFilters(f => ({ ...f, selectedReport: '', hierarchyFilters: {} }));
    } else if (key.startsWith('hier-')) {
      const lvl = Number(key.split('-')[1]);
      setFilters(f => {
        const hf = { ...f.hierarchyFilters };
        // Clear this level and all deeper levels
        for (let i = lvl; i < maxHierarchyDepth; i++) delete hf[i];
        return { ...f, hierarchyFilters: hf };
      });
    } else if (key === 'keySearch') {
      setFilters(f => ({ ...f, keySearch: '' }));
    } else if (key === 'contentSearch') {
      setFilters(f => ({ ...f, contentSearch: '' }));
    }
  };

  const clearAll = () => {
    setFilters({ selectedSheet: '', selectedReport: '', hierarchyFilters: {}, keySearch: '', contentSearch: '' });
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-semibold text-gray-900 uppercase tracking-wide">Filters</h2>
        <div className="flex items-center gap-3">
          <span className="text-sm font-medium text-teal-700 bg-teal-50 px-3 py-1 rounded-full">
            {matchCount.toLocaleString()} / {totalCount.toLocaleString()}
          </span>
          {activeFilters.length > 0 && (
            <button onClick={clearAll} className="text-xs text-red-500 hover:text-red-700 font-medium">
              Clear all
            </button>
          )}
        </div>
      </div>

      {/* Active filter chips */}
      {activeFilters.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-4">
          {activeFilters.map(af => (
            <span key={af.key} className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${af.key === 'selectedSheet' ? getChipColor(filters.selectedSheet) : 'bg-gray-100 text-gray-700'}`}>
              {af.label}
              <button onClick={() => removeFilter(af.key)} className="ml-1 hover:text-red-500">&times;</button>
            </span>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {/* Sheet selector */}
        <div>
          <label className="block text-xs font-medium text-gray-500 mb-1">Report Group / Sheet</label>
          <SearchableSelect
            value={filters.selectedSheet}
            onChange={(v) => setFilters(f => ({ ...f, selectedSheet: v, selectedReport: '', hierarchyFilters: {} }))}
            options={availableSheets}
            placeholder="All sheets"
          />
        </div>

        {/* Report identifier */}
        <div>
          <label className="block text-xs font-medium text-gray-500 mb-1">Report Identifier</label>
          <SearchableSelect
            value={filters.selectedReport}
            onChange={(v) => setFilters(f => ({ ...f, selectedReport: v, hierarchyFilters: {} }))}
            options={availableReports}
            placeholder="All reports"
          />
        </div>

        {/* Dynamic hierarchy filters */}
        {filters.selectedSheet && Array.from({ length: maxHierarchyDepth }, (_, i) => (
          <div key={i}>
            <label className="block text-xs font-medium text-gray-500 mb-1">
              {hierarchyColumnNames[i] || `Level ${i + 1}`}
            </label>
            <SearchableSelect
              value={filters.hierarchyFilters?.[i] || ''}
              onChange={(v) => setFilters(f => {
                const hf = { ...f.hierarchyFilters };
                hf[i] = v;
                // Clear deeper levels
                for (let j = i + 1; j < maxHierarchyDepth; j++) delete hf[j];
                return { ...f, hierarchyFilters: hf };
              })}
              options={hierarchyOptions[i] || []}
              placeholder={`All ${hierarchyColumnNames[i] || `Level ${i + 1}`}`}
            />
          </div>
        ))}

        {/* Key search */}
        <div>
          <label className="block text-xs font-medium text-gray-500 mb-1">Search by Key</label>
          <input
            type="text"
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg outline-none focus:border-teal-400 transition-colors"
            placeholder="e.g. type2Diabetes"
            value={filters.keySearch}
            onChange={(e) => setFilters(f => ({ ...f, keySearch: e.target.value }))}
          />
        </div>

        {/* Content search */}
        <div>
          <label className="block text-xs font-medium text-gray-500 mb-1">Search en-CN Content</label>
          <input
            type="text"
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg outline-none focus:border-teal-400 transition-colors"
            placeholder="Search content..."
            value={filters.contentSearch}
            onChange={(e) => setFilters(f => ({ ...f, contentSearch: e.target.value }))}
          />
        </div>
      </div>
    </div>
  );
}
