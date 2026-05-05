import * as XLSX from 'xlsx';

const IGNORED_SHEETS = new Set([
  'Summary', 'ARCHIVED (CONTENT)', 'Export', 'ARCHIVED (TOPICS)', 'PDF'
]);

// Parse the uploaded Excel workbook
export function parseWorkbook(arrayBuffer) {
  const wb = XLSX.read(arrayBuffer, { type: 'array' });
  const warnings = [];
  const sheetResults = [];
  let overviewData = null;

  for (const sheetName of wb.SheetNames) {
    if (IGNORED_SHEETS.has(sheetName)) continue;

    const ws = wb.Sheets[sheetName];
    const rows = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '' });

    if (rows.length < 2) {
      warnings.push({ sheet: sheetName, message: 'Sheet has fewer than 2 rows, skipping' });
      continue;
    }

    // Row index 1 = row 2 in Excel (headers)
    const headerRow = rows[1].map(c => (c != null ? String(c).trim() : ''));

    if (sheetName === 'Overview') {
      overviewData = parseOverviewSheet(headerRow, rows, warnings);
      continue;
    }

    // Find Key column (case-insensitive)
    const keyColIdx = headerRow.findIndex(h => h.toLowerCase() === 'key');
    if (keyColIdx === -1) {
      warnings.push({ sheet: sheetName, message: 'No "Key" column found in row 2, skipping' });
      continue;
    }

    // Find en-CN column
    const enCnColIdx = headerRow.findIndex(h => h === 'en-CN');
    if (enCnColIdx === -1) {
      warnings.push({ sheet: sheetName, message: 'No "en-CN" column found in row 2, skipping' });
      continue;
    }

    // Hierarchy columns = all columns before Key that have non-empty headers
    const hierarchyColumnNames = [];
    const hierarchyColIndices = [];
    for (let i = 0; i < keyColIdx; i++) {
      const name = headerRow[i];
      if (name) {
        hierarchyColumnNames.push(name);
        hierarchyColIndices.push(i);
      }
    }

    // Parse data rows (starting from row index 2 = row 3 in Excel)
    const records = [];
    let skippedBlank = 0;
    let skippedComment = 0;

    for (let rowIdx = 2; rowIdx < rows.length; rowIdx++) {
      const row = rows[rowIdx];
      const firstCell = row[0] != null ? String(row[0]).trim() : '';

      // Skip comment rows
      if (firstCell.startsWith('//')) {
        skippedComment++;
        continue;
      }

      const keyVal = row[keyColIdx] != null ? String(row[keyColIdx]).trim() : '';
      const enCnVal = row[enCnColIdx] != null ? String(row[enCnColIdx]).trim() : '';

      // Skip blank key rows
      if (!keyVal) {
        skippedBlank++;
        continue;
      }

      const hierarchyValues = hierarchyColIndices.map(i =>
        row[i] != null ? String(row[i]).trim() : ''
      );

      const keyParts = keyVal.split('.');
      const reportIdentifier = keyParts[0] || '';

      records.push({
        sheetName,
        rowNumber: rowIdx + 1, // 1-indexed Excel row
        hierarchyColumnNames,
        hierarchyValues,
        key: keyVal,
        keyParts,
        reportIdentifier,
        enCN: enCnVal,
      });
    }

    if (skippedBlank > 0) {
      warnings.push({ sheet: sheetName, message: `Skipped ${skippedBlank} blank rows` });
    }
    if (skippedComment > 0) {
      warnings.push({ sheet: sheetName, message: `Skipped ${skippedComment} comment rows` });
    }

    // Compute metadata
    const reportIdentifiers = [...new Set(records.map(r => r.reportIdentifier))].sort();
    const hierarchyDistinct = hierarchyColumnNames.map((_, levelIdx) =>
      [...new Set(records.map(r => r.hierarchyValues[levelIdx]).filter(Boolean))].sort()
    );

    sheetResults.push({
      sheetName,
      records,
      hierarchyColumnNames,
      hierarchyDepth: hierarchyColumnNames.length,
      reportIdentifiers,
      hierarchyDistinct,
      rowCount: records.length,
    });
  }

  const ignoredSheets = wb.SheetNames.filter(n => IGNORED_SHEETS.has(n));

  return {
    sheets: sheetResults,
    overviewData,
    ignoredSheets,
    warnings,
    allRecords: sheetResults.flatMap(s => s.records),
  };
}

function parseOverviewSheet(headerRow, rows, warnings) {
  const groupIdx = headerRow.findIndex(h => h === 'Report Group');
  const typeIdx = headerRow.findIndex(h => h === 'Report Type');
  const enCnIdx = headerRow.findIndex(h => h === 'en-CN');

  if (groupIdx === -1 || enCnIdx === -1) {
    warnings.push({ sheet: 'Overview', message: 'Missing expected columns' });
    return null;
  }

  const records = [];
  for (let i = 2; i < rows.length; i++) {
    const row = rows[i];
    const group = row[groupIdx] != null ? String(row[groupIdx]).trim() : '';
    const type = typeIdx >= 0 && row[typeIdx] != null ? String(row[typeIdx]).trim() : '';
    const enCn = row[enCnIdx] != null ? String(row[enCnIdx]).trim() : '';
    if (group && enCn) {
      records.push({ reportGroup: group, reportType: type, enCN: enCn });
    }
  }

  // Group by reportGroup
  const grouped = {};
  for (const r of records) {
    if (!grouped[r.reportGroup]) grouped[r.reportGroup] = [];
    grouped[r.reportGroup].push(r);
  }

  return { records, grouped };
}
