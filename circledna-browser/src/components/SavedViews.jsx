import { useState } from 'react';

export default function SavedViews({ views, onSave, onDelete, onLoad, currentFilters }) {
  const [showSave, setShowSave] = useState(false);
  const [name, setName] = useState('');

  const handleSave = () => {
    if (name.trim()) {
      onSave(name.trim(), currentFilters);
      setName('');
      setShowSave(false);
    }
  };

  if (views.length === 0 && !showSave) {
    return (
      <button
        onClick={() => setShowSave(true)}
        className="text-xs text-teal-600 hover:text-teal-800 font-medium flex items-center gap-1"
      >
        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
        </svg>
        Save view
      </button>
    );
  }

  return (
    <div className="flex items-center gap-2 flex-wrap">
      {views.map(v => (
        <div key={v.name} className="inline-flex items-center gap-1 bg-indigo-50 rounded-full pl-3 pr-1 py-1">
          <button
            onClick={() => onLoad(v.filters)}
            className="text-xs text-indigo-700 font-medium hover:text-indigo-900"
          >
            {v.name}
          </button>
          <button
            onClick={() => onDelete(v.name)}
            className="w-4 h-4 flex items-center justify-center text-indigo-400 hover:text-red-500 rounded-full"
          >
            &times;
          </button>
        </div>
      ))}
      {showSave ? (
        <div className="inline-flex items-center gap-1">
          <input
            type="text"
            className="px-2 py-1 text-xs border border-gray-300 rounded-lg outline-none focus:border-teal-400 w-32"
            placeholder="View name..."
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSave()}
            autoFocus
          />
          <button onClick={handleSave} className="text-xs text-teal-600 hover:text-teal-800 font-medium">Save</button>
          <button onClick={() => { setShowSave(false); setName(''); }} className="text-xs text-gray-400 hover:text-gray-600">&times;</button>
        </div>
      ) : (
        <button
          onClick={() => setShowSave(true)}
          className="text-xs text-teal-600 hover:text-teal-800 font-medium"
        >
          + Save view
        </button>
      )}
    </div>
  );
}
