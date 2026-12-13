import {parseCsv} from './csv-data.mjs';

export function compareCsvByKey(before, after, key) {
  function read(source) {
    if (source.length > 1_000_000) throw new Error('Each CSV must contain at most one million characters.');
    const [headers, ...rows] = parseCsv(source);
    const index = headers.indexOf(key);
    if (!key || index < 0 || new Set(headers).size !== headers.length || headers.some(h => !h.trim())) throw new Error('Use unique, nonempty headers and a key column present in both files.');
    const map = new Map();
    for (const row of rows) {
      if (row.length !== headers.length) throw new Error('Every CSV record must match its header width.');
      if (!row[index].trim() || map.has(row[index])) throw new Error('Key values must be nonempty and unique in each file.');
      map.set(row[index], row);
    }
    return {headers, map};
  }
  const a = read(before), b = read(after);
  if (a.headers.length !== b.headers.length || a.headers.some(h => !b.headers.includes(h))) throw new Error('Both files must have the same column names.');
  const order = a.headers.map(h => b.headers.indexOf(h));
  const result = {added: [], removed: [], changed: []};
  for (const [id, row] of a.map) {
    if (!b.map.has(id)) result.removed.push(id);
    else {
      const next = b.map.get(id);
      const columns = a.headers.filter((_, i) => row[i] !== next[order[i]]);
      if (columns.length) result.changed.push({key:id, columns});
    }
  }
  for (const id of b.map.keys()) if (!a.map.has(id)) result.added.push(id);
  return result;
}

export function splitTokenBudget(text, budget, count) {
  if (!Number.isSafeInteger(budget) || budget < 1) throw new Error('Enter a positive whole-number token budget.');
  const chunks = [];
  let pending = '';
  for (const part of text.split(/(?<=\n\n)(?!\n)/)) {
    if (part && count(part) > budget) throw new Error('A paragraph exceeds this budget. Increase it or add paragraph breaks.');
    if (pending && count(pending + part) > budget) {
      chunks.push(pending);
      pending = '';
    }
    pending += part;
  }
  if (pending) chunks.push(pending);
  return chunks;
}

export function pdfDimensions({view, userUnit, rotate}) {
  const dimensions = [(view[2] - view[0]) * userUnit, (view[3] - view[1]) * userUnit];
  return rotate % 180 ? dimensions.reverse() : dimensions;
}
