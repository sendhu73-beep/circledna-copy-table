import { useCallback, useState } from 'react';
import { useData } from '../data/dataStore.jsx';

export default function FileUploader() {
  const { loadFile, loading } = useData();
  const [dragOver, setDragOver] = useState(false);

  const handleFile = useCallback((file) => {
    if (file && (file.name.endsWith('.xlsx') || file.name.endsWith('.xls'))) {
      loadFile(file);
    }
  }, [loadFile]);

  const onDrop = useCallback((e) => {
    e.preventDefault();
    setDragOver(false);
    handleFile(e.dataTransfer.files[0]);
  }, [handleFile]);

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-teal-50 via-white to-cyan-50">
      <div className="text-center max-w-lg mx-auto px-6">
        <div className="mb-8">
          <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-br from-teal-500 to-cyan-600 rounded-2xl flex items-center justify-center shadow-lg">
            <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">CircleDNA Copy Table Browser</h1>
          <p className="text-gray-500">Upload your Whole Exome Report workbook to browse and search content</p>
        </div>

        <div
          className={`border-2 border-dashed rounded-2xl p-12 transition-all cursor-pointer
            ${dragOver ? 'border-teal-500 bg-teal-50 scale-[1.02]' : 'border-gray-300 bg-white hover:border-teal-400 hover:bg-teal-50/50'}`}
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={onDrop}
          onClick={() => {
            const input = document.createElement('input');
            input.type = 'file';
            input.accept = '.xlsx,.xls';
            input.onchange = (e) => handleFile(e.target.files[0]);
            input.click();
          }}
        >
          {loading ? (
            <div className="flex flex-col items-center gap-3">
              <div className="w-8 h-8 border-3 border-teal-500 border-t-transparent rounded-full animate-spin" />
              <p className="text-teal-700 font-medium">Parsing workbook...</p>
            </div>
          ) : (
            <>
              <svg className="w-12 h-12 mx-auto text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
              <p className="text-gray-600 font-medium mb-1">Drop your .xlsx file here</p>
              <p className="text-sm text-gray-400">or click to browse</p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
