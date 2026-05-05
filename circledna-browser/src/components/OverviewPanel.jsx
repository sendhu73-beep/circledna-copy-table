const GROUP_COLORS = {
  'Diet': { bg: 'bg-orange-50', border: 'border-orange-200', text: 'text-orange-700', icon: '🍽️' },
  'Nutrients': { bg: 'bg-green-50', border: 'border-green-200', text: 'text-green-700', icon: '💊' },
  'Fitness': { bg: 'bg-blue-50', border: 'border-blue-200', text: 'text-blue-700', icon: '🏃' },
  'Skin': { bg: 'bg-pink-50', border: 'border-pink-200', text: 'text-pink-700', icon: '✨' },
  'Well-Being': { bg: 'bg-purple-50', border: 'border-purple-200', text: 'text-purple-700', icon: '🧘' },
  'Disease Risk': { bg: 'bg-red-50', border: 'border-red-200', text: 'text-red-700', icon: '🩺' },
  'Cancer': { bg: 'bg-red-50', border: 'border-red-200', text: 'text-red-800', icon: '🎗️' },
  'Carrier': { bg: 'bg-amber-50', border: 'border-amber-200', text: 'text-amber-700', icon: '🧬' },
  'Drugs': { bg: 'bg-indigo-50', border: 'border-indigo-200', text: 'text-indigo-700', icon: '💉' },
  'Ancestry': { bg: 'bg-emerald-50', border: 'border-emerald-200', text: 'text-emerald-700', icon: '🌍' },
  'Population Health': { bg: 'bg-cyan-50', border: 'border-cyan-200', text: 'text-cyan-700', icon: '📊' },
  'Neuropsychiatric': { bg: 'bg-violet-50', border: 'border-violet-200', text: 'text-violet-700', icon: '🧠' },
  'Stress & Sleep': { bg: 'bg-teal-50', border: 'border-teal-200', text: 'text-teal-700', icon: '😴' },
  'Physical Traits': { bg: 'bg-sky-50', border: 'border-sky-200', text: 'text-sky-700', icon: '🧍' },
  'Personality Traits': { bg: 'bg-fuchsia-50', border: 'border-fuchsia-200', text: 'text-fuchsia-700', icon: '🎭' },
  'Behavioural Traits': { bg: 'bg-rose-50', border: 'border-rose-200', text: 'text-rose-700', icon: '🔄' },
  'Success Genes': { bg: 'bg-yellow-50', border: 'border-yellow-200', text: 'text-yellow-700', icon: '🏆' },
  'Music & Dance': { bg: 'bg-lime-50', border: 'border-lime-200', text: 'text-lime-700', icon: '🎵' },
  'Pollution': { bg: 'bg-stone-50', border: 'border-stone-200', text: 'text-stone-700', icon: '🏭' },
  'Sexuality': { bg: 'bg-pink-50', border: 'border-pink-200', text: 'text-pink-600', icon: '💕' },
  'Shared': { bg: 'bg-gray-50', border: 'border-gray-200', text: 'text-gray-700', icon: '🔗' },
  'questionnaire': { bg: 'bg-slate-50', border: 'border-slate-200', text: 'text-slate-700', icon: '📝' },
};

function getGroupStyle(name) {
  return GROUP_COLORS[name] || { bg: 'bg-gray-50', border: 'border-gray-200', text: 'text-gray-700', icon: '📄' };
}

export default function OverviewPanel({ overviewData, sheets, onSelectSheet }) {
  // Group sheets with their overview data
  const sheetInfo = sheets.map(s => {
    const overviewItems = overviewData?.grouped?.[s.sheetName] || [];
    const style = getGroupStyle(s.sheetName);
    return { ...s, overviewItems, style };
  });

  return (
    <div className="mb-6">
      <h2 className="text-sm font-semibold text-gray-900 uppercase tracking-wide mb-3">Report Groups</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
        {sheetInfo.map(s => (
          <button
            key={s.sheetName}
            onClick={() => onSelectSheet(s.sheetName)}
            className={`${s.style.bg} ${s.style.border} border rounded-xl p-3 text-left hover:shadow-md transition-all hover:scale-[1.02] active:scale-[0.98]`}
          >
            <div className="text-2xl mb-1">{s.style.icon}</div>
            <p className={`text-sm font-semibold ${s.style.text} truncate`}>{s.sheetName}</p>
            <p className="text-xs text-gray-500 mt-0.5">{s.rowCount.toLocaleString()} rows</p>
            <p className="text-xs text-gray-400">{s.reportIdentifiers.length} reports</p>
            {s.overviewItems.length > 0 && (
              <p className="text-xs text-gray-400 mt-1 truncate">
                {s.overviewItems.slice(0, 2).map(o => o.enCN).join(', ')}
              </p>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
