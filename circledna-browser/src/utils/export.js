// CSV export
export function exportCSV(records) {
  const maxHierarchy = Math.max(...records.map(r => r.hierarchyValues.length), 0);
  const hierHeaders = [];
  for (let i = 0; i < maxHierarchy; i++) {
    const name = records[0]?.hierarchyColumnNames?.[i] || `Level ${i + 1}`;
    hierHeaders.push(name);
  }

  const headers = ['Sheet', 'Row', 'Key', ...hierHeaders, 'en-CN'];

  const csvRows = [headers.map(escapeCSV).join(',')];
  for (const r of records) {
    const hierVals = [];
    for (let i = 0; i < maxHierarchy; i++) {
      hierVals.push(r.hierarchyValues[i] || '');
    }
    const row = [r.sheetName, r.rowNumber, r.key, ...hierVals, r.enCN];
    csvRows.push(row.map(escapeCSV).join(','));
  }

  downloadFile(csvRows.join('\n'), 'circledna-export.csv', 'text/csv');
}

function escapeCSV(val) {
  const str = String(val ?? '');
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

// JSON export
export function exportJSON(records) {
  const data = records.map(r => ({
    sheet: r.sheetName,
    row: r.rowNumber,
    key: r.key,
    reportIdentifier: r.reportIdentifier,
    keyParts: r.keyParts,
    hierarchyPath: r.hierarchyColumnNames.map((name, i) => ({
      column: name,
      value: r.hierarchyValues[i] || '',
    })),
    enCN: r.enCN,
  }));
  downloadFile(JSON.stringify(data, null, 2), 'circledna-export.json', 'application/json');
}

// Print-friendly view
export function exportPrint(records) {
  const html = `<!DOCTYPE html>
<html><head><title>CircleDNA Export</title>
<style>
  body { font-family: system-ui, sans-serif; max-width: 900px; margin: 0 auto; padding: 20px; color: #1e293b; }
  h1 { font-size: 18px; color: #0d9488; border-bottom: 2px solid #0d9488; padding-bottom: 8px; }
  .record { border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px; margin-bottom: 16px; page-break-inside: avoid; }
  .record-header { font-size: 11px; color: #64748b; margin-bottom: 8px; }
  .key { font-family: monospace; font-size: 13px; color: #0d9488; font-weight: 600; margin-bottom: 8px; }
  .hierarchy { font-size: 12px; color: #475569; margin-bottom: 8px; }
  .content { font-size: 14px; line-height: 1.6; white-space: pre-wrap; }
  .meta { display: flex; gap: 16px; font-size: 11px; color: #94a3b8; margin-top: 8px; }
</style></head><body>
<h1>CircleDNA Content Export (${records.length} records)</h1>
${records.map(r => `
<div class="record">
  <div class="record-header">${r.sheetName} &middot; Row ${r.rowNumber}</div>
  <div class="key">${escapeHTML(r.key)}</div>
  <div class="hierarchy">${r.hierarchyColumnNames.map((n, i) => r.hierarchyValues[i] ? `${n}: ${r.hierarchyValues[i]}` : '').filter(Boolean).join(' &rarr; ')}</div>
  <div class="content">${escapeHTML(r.enCN)}</div>
</div>`).join('')}
<script>window.print();</script>
</body></html>`;

  const w = window.open('', '_blank');
  w.document.write(html);
  w.document.close();
}

function escapeHTML(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function downloadFile(content, filename, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
