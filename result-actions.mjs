import {csvText, downloadBlob} from './tabular-export.mjs';

export async function copyResult(text) {
 if (!text) throw new Error('Calculate a result first.');
 if (!globalThis.navigator?.clipboard?.writeText) throw new Error('Clipboard unavailable. Select the result and copy it manually.');
 await navigator.clipboard.writeText(text);
 globalThis.window?.dispatchEvent(new CustomEvent('formatnest:output-action',{detail:{action:'copy'}}));
 return 'Result copied.';
}

export async function shareResult({title, text, url}) {
 if (!text) throw new Error('Calculate a result first.');
 if (globalThis.navigator?.share) {
  try { await navigator.share({title, text, url});globalThis.window?.dispatchEvent(new CustomEvent('formatnest:output-action',{detail:{action:'share'}})); return 'Result shared.'; }
  catch (error) { if (error.name === 'AbortError') return 'Sharing cancelled.'; throw error; }
 }
 await copyResult(url);
 return 'Share link copied.';
}

export function exportResult(text, rows, headers, slug) {
 if (!text) throw new Error('Calculate a result first.');
 const data = rows ? [headers, ...rows] : text.split('\n').map(line => [line]);
 downloadBlob(new Blob([csvText(data)], {type:'text/csv;charset=utf-8'}), `${slug}-result.csv`);
 return 'CSV download started.';
}
