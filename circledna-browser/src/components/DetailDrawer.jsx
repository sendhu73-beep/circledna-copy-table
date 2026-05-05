import { useState } from 'react';

export default function DetailDrawer({ record, onClose }) {
  const [copiedField, setCopiedField] = useState(null);

  if (!record) return null;

  const copyToClipboard = (text, field) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 1500);
  };

  const breadcrumb = record.hierarchyColumnNames
    .map((name, i) => record.hierarchyValues[i] ? `${name}: ${record.hierarchyValues[i]}` : null)
    .filter(Boolean)
    .join(' → ');

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black/30 z-40 transition-opacity" onClick={onClose} />

      {/* Drawer */}
      <div className="fixed right-0 top-0 bottom-0 w-full max-w-2xl bg-white shadow-2xl z-50 flex flex-col animate-slide-in">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-teal-50 to-cyan-50">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Record Detail</h2>
            <p className="text-xs text-gray-500 mt-0.5">{record.sheetName} · Row {record.rowNumber}</p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-200 text-gray-500"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {/* Breadcrumb */}
          {breadcrumb && (
            <div className="bg-gray-50 rounded-lg px-4 py-3">
              <p className="text-xs font-medium text-gray-500 mb-1">Hierarchy Path</p>
              <p className="text-sm text-gray-700">{breadcrumb}</p>
            </div>
          )}

          {/* Key */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <p className="text-xs font-medium text-gray-500">Key</p>
              <CopyButton text={record.key} field="key" copiedField={copiedField} onCopy={copyToClipboard} />
            </div>
            <code className="block bg-teal-50 text-teal-800 px-4 py-3 rounded-lg text-sm font-mono break-all">
              {record.key}
            </code>
          </div>

          {/* Key Parts */}
          <div>
            <p className="text-xs font-medium text-gray-500 mb-2">Key Parts</p>
            <div className="flex flex-wrap gap-1.5">
              {record.keyParts.map((part, i) => (
                <span key={i} className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700">
                  {i === 0 && <span className="w-1.5 h-1.5 rounded-full bg-teal-500 mr-1.5"></span>}
                  {part}
                </span>
              ))}
            </div>
          </div>

          {/* Report Identifier */}
          <div className="flex gap-8">
            <div>
              <p className="text-xs font-medium text-gray-500 mb-1">Report Identifier</p>
              <span className="text-sm font-semibold text-teal-700">{record.reportIdentifier}</span>
            </div>
            <div>
              <p className="text-xs font-medium text-gray-500 mb-1">Sheet</p>
              <span className="text-sm font-medium text-gray-700">{record.sheetName}</span>
            </div>
            <div>
              <p className="text-xs font-medium text-gray-500 mb-1">Row</p>
              <span className="text-sm font-mono text-gray-600">{record.rowNumber}</span>
            </div>
          </div>

          {/* Hierarchy columns detail */}
          {record.hierarchyValues.some(v => v) && (
            <div>
              <p className="text-xs font-medium text-gray-500 mb-2">Hierarchy Levels</p>
              <div className="grid grid-cols-2 gap-2">
                {record.hierarchyColumnNames.map((name, i) => (
                  record.hierarchyValues[i] && (
                    <div key={i} className="bg-gray-50 rounded-lg px-3 py-2">
                      <p className="text-xs text-gray-400">{name}</p>
                      <p className="text-sm text-gray-700 font-medium">{record.hierarchyValues[i]}</p>
                    </div>
                  )
                ))}
              </div>
            </div>
          )}

          {/* en-CN Content - the main attraction */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-medium text-gray-500">en-CN Content</p>
              <CopyButton text={record.enCN} field="content" copiedField={copiedField} onCopy={copyToClipboard} />
            </div>
            <div className="bg-gradient-to-br from-gray-50 to-white border border-gray-200 rounded-xl px-5 py-4 text-sm text-gray-800 leading-relaxed whitespace-pre-wrap break-words min-h-[100px]">
              {record.enCN || <span className="text-gray-400 italic">Empty content</span>}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-gray-200 bg-gray-50 flex gap-2">
          <button
            className="px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors text-sm font-medium"
            onClick={() => copyToClipboard(record.enCN, 'footer-content')}
          >
            {copiedField === 'footer-content' ? 'Copied!' : 'Copy Content'}
          </button>
          <button
            className="px-4 py-2 bg-white text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium"
            onClick={() => copyToClipboard(record.key, 'footer-key')}
          >
            {copiedField === 'footer-key' ? 'Copied!' : 'Copy Key'}
          </button>
          <button
            className="px-4 py-2 bg-white text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium"
            onClick={() => copyToClipboard(`${record.key}\t${record.enCN}`, 'footer-both')}
          >
            {copiedField === 'footer-both' ? 'Copied!' : 'Copy Key + Content'}
          </button>
        </div>
      </div>

      <style>{`
        @keyframes slideIn {
          from { transform: translateX(100%); }
          to { transform: translateX(0); }
        }
        .animate-slide-in { animation: slideIn 0.2s ease-out; }
      `}</style>
    </>
  );
}

function CopyButton({ text, field, copiedField, onCopy }) {
  return (
    <button
      className="text-xs text-teal-600 hover:text-teal-800 font-medium flex items-center gap-1"
      onClick={() => onCopy(text, field)}
    >
      {copiedField === field ? (
        <>
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
          Copied!
        </>
      ) : (
        <>
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
          </svg>
          Copy
        </>
      )}
    </button>
  );
}
