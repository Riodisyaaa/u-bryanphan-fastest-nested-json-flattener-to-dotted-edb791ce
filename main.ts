// Fastest Nested JSON Flattener to Dotted CSV.
// Reads the single /input/<id>.in JSON array of objects, flattens nested
// plain objects into dotted column names, keeps arrays as compact JSON,
// and writes /output/<id>.out as CSV with LF line ends.
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from 'node:fs';

const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

let inName = '';
for (const name of readdirSync(inDir)) {
  if (name.endsWith('.in')) { inName = name; break; }
}
const text = readFileSync(inDir + '/' + inName, 'utf8');
const rows = JSON.parse(text);

const NEEDS_QUOTE = /[",\n\r]/;

// Quote a field exactly when it holds a comma, quote, LF or CR.
function field(s) {
  if (NEEDS_QUOTE.test(s)) return '"' + s.replaceAll('"', '""') + '"';
  return s;
}

// Column registry: null-prototype object so __proto__/constructor are safe.
const seen = Object.create(null);
const colNames = [];

// Per row: flat [name, cell, name, cell, ...] pairs, cells pre-formatted.
const rowPairs = new Array(rows.length);

function walk(obj, prefix, pairs) {
  const keys = Object.keys(obj);
  const seenCols = seen;
  const names = colNames;
  for (let i = 0; i < keys.length; i++) {
    const k = keys[i];
    const v = obj[k];
    const name = prefix === '' ? k : prefix + '.' + k;
    if (v !== null && typeof v === 'object' && !Array.isArray(v)) {
      walk(v, name, pairs);
    } else {
      if (seenCols[name] === undefined) {
        seenCols[name] = 1;
        names.push(name);
      }
      let cell;
      if (v === null) cell = '';
      else if (typeof v === 'string') cell = field(v);
      else if (typeof v === 'object') cell = field(JSON.stringify(v));
      else cell = String(v); // number or boolean, JSON.stringify form
      pairs.push(name, cell);
    }
  }
}

for (let r = 0; r < rows.length; r++) {
  const pairs = [];
  walk(rows[r], '', pairs);
  rowPairs[r] = pairs;
}

colNames.sort(); // JavaScript default UTF-16 order, as specified
const nCols = colNames.length;
const colIndex = Object.create(null);
const headerCells = new Array(nCols);
for (let i = 0; i < nCols; i++) {
  colIndex[colNames[i]] = i;
  headerCells[i] = field(colNames[i]);
}

const lines = new Array(rows.length + 1);
lines[0] = headerCells.join(',');
const cells = new Array(nCols);
for (let r = 0; r < rows.length; r++) {
  cells.fill('');
  const pairs = rowPairs[r];
  for (let i = 0; i < pairs.length; i += 2) {
    cells[colIndex[pairs[i]]] = pairs[i + 1];
  }
  lines[r + 1] = cells.join(',');
}

mkdirSync(outDir, { recursive: true });
writeFileSync(outDir + '/' + inName.slice(0, -3) + '.out', lines.join('\n') + '\n');
