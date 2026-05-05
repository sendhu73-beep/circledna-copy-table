# CircleDNA Copy Table Browser

A local web app for browsing, searching, filtering, and exporting `en-CN` content from the CircleDNA Whole Exome Report Excel workbook.

## Purpose

This tool lets content/product teams quickly retrieve any `en-CN` text by navigating through report groups, report identifiers, and hierarchical key structures — without manually reconstructing full keys or scrolling through massive spreadsheets.

## Workbook Assumptions

- **Headers are in row 2** of each sheet; row 1 is a title row; data starts at row 3.
- Each report-group sheet has a `Key` (or `key`) column and an `en-CN` column, both detected dynamically from row 2.
- All columns before `Key` are treated as hierarchy columns (varying depth per sheet: 5–9 levels).
- The `Overview` sheet maps report groups to report types with en-CN display names.
- Comment rows (starting with `//`) and blank rows are skipped gracefully.

## Ignored Sheets

These sheets are excluded from parsing:
- `Summary`
- `ARCHIVED (CONTENT)`
- `Export`
- `ARCHIVED (TOPICS)`
- `PDF`

## Parser Logic

1. The parser reads the workbook client-side using SheetJS (xlsx).
2. For each sheet not in the ignored list, it reads row 2 to find headers.
3. It locates the `Key`/`key` column (case-insensitive) and the `en-CN` column.
4. All columns before `Key` with non-empty headers become hierarchy columns.
5. Each valid data row produces a normalized record with: sheet name, row number, hierarchy values, full key, key parts (dot-split), report identifier (first key part), and en-CN content.
6. Warnings are collected for skipped rows, missing columns, and irregular schemas.

## Dynamic Hierarchy Detection

Different sheets have different hierarchy depths:
- Most sheets: 5 hierarchy columns
- Ancestry, Success Genes: 6 columns
- Cancer 2: 7 columns
- Cancer 1, Carrier: 9 columns

The app detects this automatically per sheet and renders the appropriate number of filter dropdowns when a sheet is selected.

## Run Instructions

```bash
cd circledna-browser
npm install
npm run dev
```

Then open http://localhost:5173 and drag-drop your `.xlsx` file onto the upload zone.

## Export Behavior

Three export formats are available for the current filtered results:

- **CSV**: Downloads a CSV with columns: Sheet, Row, Key, Hierarchy values, en-CN
- **JSON**: Downloads a structured JSON array with all record fields
- **Print / PDF**: Opens a clean formatted view in a new window and triggers the browser print dialog (save as PDF from there)

All exports include full en-CN content, full keys, sheet names, row numbers, and hierarchy paths.

## Architecture

```
src/
  parser/excelParser.js   — SheetJS-based workbook parser with dynamic schema detection
  data/dataStore.jsx      — React context for parsed data, warnings, and metadata
  hooks/useFilteredData.js — Progressive filtering chain with option narrowing
  hooks/useSavedViews.js  — localStorage-based filter preset save/load
  components/             — UI components (FileUploader, FiltersPanel, ResultsTable, etc.)
  utils/export.js         — CSV, JSON, and print export utilities
```

## Tech Stack

- Vite + React 18
- TailwindCSS v4
- SheetJS (xlsx) for client-side Excel parsing
- No backend — runs entirely in the browser
