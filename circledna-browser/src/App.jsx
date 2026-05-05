import { useState } from 'react';
import { useData } from './data/dataStore.jsx';
import { useFilteredData } from './hooks/useFilteredData';
import { useSavedViews } from './hooks/useSavedViews';
import FileUploader from './components/FileUploader';
import OverviewPanel from './components/OverviewPanel';
import FiltersPanel from './components/FiltersPanel';
import ResultsTable from './components/ResultsTable';
import DetailDrawer from './components/DetailDrawer';
import DiagnosticsPanel from './components/DiagnosticsPanel';
import SavedViews from './components/SavedViews';
import ExportMenu from './components/ExportMenu';

const emptyFilters = {
  selectedSheet: '',
  selectedReport: '',
  hierarchyFilters: {},
  keySearch: '',
  contentSearch: '',
};

export default function App() {
  const data = useData();
  const [filters, setFilters] = useState(emptyFilters);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [mode, setMode] = useState('browse');
  const { views, saveView, deleteView } = useSavedViews();

  const {
    filteredRecords,
    matchCount,
    availableSheets,
    availableReports,
    hierarchyColumnNames,
    maxHierarchyDepth,
    hierarchyOptions,
  } = useFilteredData(data.allRecords, data.sheets, filters);

  if (!data.loaded) {
    return <FileUploader />;
  }

  const handleSelectSheet = (sheetName) => {
    setFilters({ ...emptyFilters, selectedSheet: sheetName });
    setMode('browse');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top Navigation */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-30">
        <div className="max-w-[1600px] mx-auto px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-teal-500 to-cyan-600 rounded-lg flex items-center justify-center">
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <h1 className="text-lg font-bold text-gray-900">CircleDNA Browser</h1>
            </div>

            {/* Mode toggle */}
            <div className="flex bg-gray-100 rounded-lg p-0.5">
              <button
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${mode === 'browse' ? 'bg-white text-teal-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                onClick={() => setMode('browse')}
              >
                Browse
              </button>
              <button
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${mode === 'search' ? 'bg-white text-teal-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                onClick={() => setMode('search')}
              >
                Search
              </button>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <SavedViews
              views={views}
              onSave={saveView}
              onDelete={deleteView}
              onLoad={(f) => setFilters(f)}
              currentFilters={filters}
            />
            <ExportMenu records={filteredRecords} />
            <button
              onClick={data.reset}
              className="text-xs text-gray-400 hover:text-gray-600 font-medium"
            >
              Change file
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-[1600px] mx-auto px-6 py-5 space-y-5">
        {/* Overview cards - only in browse mode without sheet selected */}
        {mode === 'browse' && !filters.selectedSheet && (
          <OverviewPanel
            overviewData={data.overviewData}
            sheets={data.sheets}
            onSelectSheet={handleSelectSheet}
          />
        )}

        {/* Filters */}
        <FiltersPanel
          filters={filters}
          setFilters={setFilters}
          availableSheets={availableSheets}
          availableReports={availableReports}
          hierarchyColumnNames={hierarchyColumnNames}
          maxHierarchyDepth={maxHierarchyDepth}
          hierarchyOptions={hierarchyOptions}
          matchCount={matchCount}
          totalCount={data.allRecords.length}
        />

        {/* Results */}
        <ResultsTable
          records={filteredRecords}
          onSelectRecord={setSelectedRecord}
        />

        {/* Diagnostics */}
        <DiagnosticsPanel
          sheets={data.sheets}
          ignoredSheets={data.ignoredSheets}
          warnings={data.warnings}
          fileName={data.fileName}
        />
      </main>

      {/* Detail drawer */}
      {selectedRecord && (
        <DetailDrawer
          record={selectedRecord}
          onClose={() => setSelectedRecord(null)}
        />
      )}
    </div>
  );
}
