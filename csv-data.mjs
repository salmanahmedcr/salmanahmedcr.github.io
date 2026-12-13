export function parseCsv(input) {
  if (typeof input !== 'string' || input.length > 10_000_000) throw new Error('CSV must be text of at most 10 million characters.');
  input = input.replace(/^\uFEFF/, '');
  if (!input.length) throw new Error('Enter CSV data.');
  const rows = []; let row = [], field = '', quoted = false, closed = false;
  const cell = () => {row.push(field); field = ''; closed = false; if (row.length > 256) throw new Error('CSV supports up to 256 columns.');};
  const line = () => {cell(); rows.push(row); row = []; if (rows.length > 100001) throw new Error('CSV supports up to 100,000 data rows.');};
  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    if (quoted) {if (ch === '"') {if (input[i+1] === '"') {field += '"'; i++;} else {quoted = false; closed = true;}} else field += ch; continue;}
    if (ch === ',') {cell(); continue;}
    if (ch === '\n' || ch === '\r') {if (ch === '\r' && input[i+1] === '\n') i++; line(); continue;}
    if (closed) throw new Error('Unexpected character after a quoted CSV field.');
    if (ch === '"') {if (field.length) throw new Error('Quotes must start at the beginning of a CSV field.'); quoted = true;} else field += ch;
  }
  if (quoted) throw new Error('CSV has an unterminated quoted field.');
  if (row.length || field.length || closed || input.endsWith(',')) line();
  if (!rows.length) throw new Error('CSV contains no records.');
  return rows;
}
export function recordsFromCsv(input) {
  const [headers, ...rows] = parseCsv(input);
  if (headers.some(h=>!h.trim()) || new Set(headers).size!==headers.length) throw new Error('CSV headers must be nonempty and unique.');
  return rows.map((row,i)=>{if (row.length!==headers.length) throw new Error(`CSV record ${i+2} has ${row.length} fields; expected ${headers.length}.`);return Object.fromEntries(headers.map((h,j)=>[h,row[j]]));});
}
export function rowsFromRecords(value) {
  const rows = Array.isArray(value) ? value : [value];
  if (!rows.length || rows.some(row=>!row || typeof row!=='object' || Array.isArray(row))) throw new Error('Use a JSON object or a nonempty array of objects.');
  const headers=[...new Set(rows.flatMap(row=>Object.keys(row)))];
  if (!headers.length) throw new Error('JSON records must contain at least one field.');
  return [headers,...rows.map(row=>headers.map(h=>{const v=row[h];return v===undefined||v===null?'':typeof v==='object'?JSON.stringify(v):v;}))];
}
