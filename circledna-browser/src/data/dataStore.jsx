import { createContext, useContext, useState, useCallback } from 'react';
import { parseWorkbook } from '../parser/excelParser';

const DataContext = createContext(null);

export function DataProvider({ children }) {
  const [state, setState] = useState({
    loaded: false,
    loading: false,
    sheets: [],
    overviewData: null,
    ignoredSheets: [],
    warnings: [],
    allRecords: [],
    fileName: null,
  });

  const loadFile = useCallback(async (file) => {
    setState(prev => ({ ...prev, loading: true }));
    try {
      const arrayBuffer = await file.arrayBuffer();
      const result = parseWorkbook(arrayBuffer);
      setState({
        loaded: true,
        loading: false,
        sheets: result.sheets,
        overviewData: result.overviewData,
        ignoredSheets: result.ignoredSheets,
        warnings: result.warnings,
        allRecords: result.allRecords,
        fileName: file.name,
      });
    } catch (err) {
      setState(prev => ({
        ...prev,
        loading: false,
        warnings: [...prev.warnings, { sheet: 'Parser', message: `Fatal error: ${err.message}` }],
      }));
    }
  }, []);

  const reset = useCallback(() => {
    setState({
      loaded: false, loading: false, sheets: [], overviewData: null,
      ignoredSheets: [], warnings: [], allRecords: [], fileName: null,
    });
  }, []);

  return (
    <DataContext.Provider value={{ ...state, loadFile, reset }}>
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData must be used within DataProvider');
  return ctx;
}
