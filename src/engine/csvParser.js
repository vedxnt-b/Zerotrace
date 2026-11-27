import { detectPII } from './detector.js';
import { RedactorEngine, REDACTION_MODES } from './redactor.js';

export function parseCSV(csvText) {
  if (!csvText || typeof csvText !== 'string') return [];

  const rows = [];
  let currentRow = [];
  let currentCell = '';
  let insideQuotes = false;
  let i = 0;
  const len = csvText.length;

  while (i < len) {
    const char = csvText[i];
    const nextChar = i + 1 < len ? csvText[i + 1] : null;

    if (char === '"') {
      if (insideQuotes && nextChar === '"') {
        currentCell += '"';
        i += 2;
        continue;
      } else {
        insideQuotes = !insideQuotes;
        i++;
        continue;
      }
    }

    if (!insideQuotes) {
      if (char === ',') {
        currentRow.push(currentCell);
        currentCell = '';
        i++;
        continue;
      }

      if (char === '\r' && nextChar === '\n') {
        currentRow.push(currentCell);
        rows.push(currentRow);
        currentRow = [];
        currentCell = '';
        i += 2;
        continue;
      }

      if (char === '\n' || char === '\r') {
        currentRow.push(currentCell);
        rows.push(currentRow);
        currentRow = [];
        currentCell = '';
        i++;
        continue;
      }
    }

    currentCell += char;
    i++;
  }

  if (currentCell.length > 0 || currentRow.length > 0) {
    currentRow.push(currentCell);
    rows.push(currentRow);
  }

  return rows;
}

export function serializeCSV(rows) {
  if (!Array.isArray(rows)) return '';

  return rows
    .map((row) =>
      row
        .map((cell) => {
          const str = cell === null || cell === undefined ? '' : String(cell);
          if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
            return `"${str.replace(/"/g, '""')}"`;
          }
          return str;
        })
        .join(',')
    )
    .join('\r\n');
}

export function sanitizeCSVDocument(csvText, {
  enabledCategories = {},
  customRules = [],
  mode = REDACTION_MODES.PSEUDONYM,
  genericMask = false,
  redactorEngine = null,
} = {}) {
  const redactor = redactorEngine || new RedactorEngine();
  redactor.reset();

  const originalGrid = parseCSV(csvText);
  if (originalGrid.length === 0) {
    return {
      sanitizedCsv: '',
      originalGrid: [],
      sanitizedGrid: [],
      modifiedCellCoords: new Set(),
      totalEntities: 0,
      vaultList: [],
    };
  }

  const sanitizedGrid = [];
  const modifiedCellCoords = new Set();
  let totalEntities = 0;
  const allDetectedEntities = [];

  for (let r = 0; r < originalGrid.length; r++) {
    const origRow = originalGrid[r];
    const sanitizedRow = [];

    for (let c = 0; c < origRow.length; c++) {
      const cellValue = origRow[c];
      if (!cellValue || cellValue.trim() === '') {
        sanitizedRow.push(cellValue);
        continue;
      }

      const { entities } = detectPII(cellValue, enabledCategories, customRules);

      if (entities.length > 0) {
        totalEntities += entities.length;
        allDetectedEntities.push(...entities);
        modifiedCellCoords.add(`${r}:${c}`);

        const result = redactor.sanitize(cellValue, entities, mode, genericMask);
        sanitizedRow.push(result.sanitizedText);
      } else {
        sanitizedRow.push(cellValue);
      }
    }

    sanitizedGrid.push(sanitizedRow);
  }

  const sanitizedCsv = serializeCSV(sanitizedGrid);
  const vaultList = Array.from(redactor.mappingVault.values());

  return {
    sanitizedCsv,
    originalGrid,
    sanitizedGrid,
    modifiedCellCoords,
    totalEntities,
    vaultList,
  };
}
