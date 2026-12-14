function bounded(value) {
  if (value.length > 50000) throw new Error('Use at most 50,000 characters per text.');
  return value;
}

const plainPhrases = new Map([
  ['in order to', 'to'],
  ['at this point in time', 'now'],
  ['in the event that', 'if'],
  ['a total of', ''],
  ['for the duration of', 'during']
]);

function findPlainPhrases(value) {
  return Array.from(bounded(value).matchAll(/\b(?:in order to|at this point in time|in the event that|a total of|for the duration of)\b/gi), match => ({
    original: match[0], replacement: plainPhrases.get(match[0].toLowerCase()), offset: match.index
  }));
}

export function suggestPlainPhrases(value) { return findPlainPhrases(value).slice(0, 30); }

const conversational = new Map(Object.entries({
  'do not': "don't", 'does not': "doesn't", 'did not': "didn't",
  'is not': "isn't", 'are not': "aren't", 'cannot': "can't",
  'will not': "won't", 'we are': "we're", 'you are': "you're",
}));
const formal = new Map([...conversational].map(([full, short]) => [short, full]));

export function previewPlainPhrases(value, tone = 'plain') {
  bounded(value);
  const protectedText = /```[\s\S]*?(?:```|$)|`[^`\n]*`|"[^"\n]*"|\u201c[^\u201d\n]*\u201d|\u2018[^\u2019\n]*\u2019/g;
  const protectedRanges = Array.from(value.matchAll(protectedText), match => [match.index, match.index + match[0].length]);
  let range = 0;
  const candidates = findPlainPhrases(value);
  if (tone === 'conversational') {
    for (const match of value.matchAll(/\b(?:do not|does not|did not|is not|are not|cannot|will not|we are|you are)\b/gi)) {
      candidates.push({original:match[0], replacement:conversational.get(match[0].toLowerCase()), offset:match.index});
    }
    candidates.sort((a,b) => a.offset-b.offset);
  } else if (tone === 'formal') {
    for (const match of value.matchAll(/\b(?:don['’]t|doesn['’]t|didn['’]t|isn['’]t|aren['’]t|can['’]t|won['’]t|we['’]re|you['’]re)\b/gi)) {
      candidates.push({original:match[0], replacement:formal.get(match[0].toLowerCase().replace('\u2019', "'")), offset:match.index});
    }
    candidates.sort((a,b) => a.offset-b.offset);
  }
  const matches = candidates.filter(match => {
    while (protectedRanges[range]?.[1] <= match.offset) range++;
    return match.replacement && !(protectedRanges[range]?.[0] < match.offset + match.original.length);
  }).slice(0, 30);
  let cursor = 0;
  let text = '';
  for (const { original, replacement, offset } of matches) {
    const word = original === original.toUpperCase() ? replacement.toUpperCase() :
      /^[A-Z]/.test(original) ? replacement[0].toUpperCase() + replacement.slice(1) : replacement;
    text += value.slice(cursor, offset) + word;
    cursor = offset + original.length;
  }
  return { text: text + value.slice(cursor), matches };
}

export function cleanText(value) {
  let text = bounded(value);
  const changes = [];
  for (const [label, pattern, replacement] of [
    ['line endings normalized', /\r\n?/g, '\n'],
    ['zero-width spaces or BOM marks removed', /[\u200b\ufeff]/g, ''],
    ['curly single quotes normalized', /[\u2018\u2019]/g, "'"],
    ['curly double quotes normalized', /[\u201c\u201d]/g, '"'],
    ['nonbreaking spaces normalized', /[\u00a0\u202f]/g, ' '],
    ['line endings trimmed', /[ \t]+$/gm, '']
  ]) {
    let count = 0;
    text = text.replace(pattern, () => { count++; return replacement; });
    if (count) changes.push(count + ' ' + label);
  }
  return { text, changes };
}

export function repeatedOpenings(value) {
  const counts = new Map();
  const sentences = new Intl.Segmenter(undefined, { granularity: 'sentence' }).segment(bounded(value));
  for (const { segment } of sentences) {
    const first = segment.trim().match(/^[\p{Ps}\p{Pi}"']*([\p{L}\p{M}]+)/u)?.[1];
    if (!first) continue;
    const key = first.normalize('NFC').toLowerCase();
    counts.set(key, (counts.get(key) || 0) + 1);
  }
  return [...counts].filter(([, count]) => count > 1).sort((a, b) => b[1] - a[1]).slice(0, 20);
}

export function compareDocuments(first, second) {
  const segmenter = new Intl.Segmenter(undefined, { granularity: 'sentence' });
  const units = value => Array.from(segmenter.segment(bounded(value)), ({ segment }) => segment.trim()).filter(Boolean);
  const normalize = sentence => sentence.normalize('NFC').toLowerCase().replace(/\s+/gu, ' ');
  const a = units(first), b = units(second);
  if (!a.length || !b.length) throw new Error('Enter text in both documents.');
  const keysA = new Set(a.map(normalize)), keysB = new Set(b.map(normalize));
  const shared = new Map();
  let firstMatched = 0;
  for (const sentence of a) {
    const key = normalize(sentence);
    if (!keysB.has(key)) continue;
    firstMatched++;
    if (!shared.has(key) && shared.size < 25) shared.set(key, sentence);
  }
  return { firstMatched, secondMatched: b.filter(sentence => keysA.has(normalize(sentence))).length,
    firstTotal: a.length, secondTotal: b.length, examples: [...shared.values()] };
}
