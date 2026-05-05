import { useMemo } from 'react';

export function useFilteredData(allRecords, sheets, filters) {
  return useMemo(() => {
    const {
      selectedSheet,
      selectedReport,
      hierarchyFilters = {},
      keySearch = '',
      contentSearch = '',
    } = filters;

    let records = allRecords;

    // Filter by sheet
    if (selectedSheet) {
      records = records.filter(r => r.sheetName === selectedSheet);
    }

    // Filter by report identifier
    if (selectedReport) {
      records = records.filter(r => r.reportIdentifier === selectedReport);
    }

    // Filter by hierarchy values
    for (const [levelIdx, value] of Object.entries(hierarchyFilters)) {
      if (value) {
        records = records.filter(r => r.hierarchyValues[Number(levelIdx)] === value);
      }
    }

    // Filter by key search
    if (keySearch) {
      const q = keySearch.toLowerCase();
      records = records.filter(r => r.key.toLowerCase().includes(q));
    }

    // Filter by en-CN search
    if (contentSearch) {
      const q = contentSearch.toLowerCase();
      records = records.filter(r => r.enCN.toLowerCase().includes(q));
    }

    // Compute available options after current filters
    const availableSheets = [...new Set(allRecords.map(r => r.sheetName))].sort();

    const filteredBySheet = selectedSheet
      ? allRecords.filter(r => r.sheetName === selectedSheet)
      : allRecords;
    const availableReports = [...new Set(filteredBySheet.map(r => r.reportIdentifier))].sort();

    // Get hierarchy info for selected sheet
    const sheetMeta = sheets.find(s => s.sheetName === selectedSheet);
    const hierarchyColumnNames = sheetMeta?.hierarchyColumnNames || [];
    const maxHierarchyDepth = sheetMeta?.hierarchyDepth || 0;

    // Progressive hierarchy options
    const hierarchyOptions = {};
    for (let level = 0; level < maxHierarchyDepth; level++) {
      let pool = filteredBySheet;
      if (selectedReport) {
        pool = pool.filter(r => r.reportIdentifier === selectedReport);
      }
      // Apply previous hierarchy filters
      for (let prevLevel = 0; prevLevel < level; prevLevel++) {
        if (hierarchyFilters[prevLevel]) {
          pool = pool.filter(r => r.hierarchyValues[prevLevel] === hierarchyFilters[prevLevel]);
        }
      }
      hierarchyOptions[level] = [...new Set(pool.map(r => r.hierarchyValues[level]).filter(Boolean))].sort();
    }

    return {
      filteredRecords: records,
      matchCount: records.length,
      availableSheets,
      availableReports,
      hierarchyColumnNames,
      maxHierarchyDepth,
      hierarchyOptions,
    };
  }, [allRecords, sheets, filters]);
}
