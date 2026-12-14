export function readability(text) {
  if (text.length > 20000) throw new Error('Use no more than 20,000 characters.');
  const words = text.toLowerCase().match(/[a-z]+(?:'[a-z]+)?/g) || [];
  const sentences = [...new Intl.Segmenter('en', { granularity: 'sentence' }).segment(text)]
    .filter(({ segment }) => /[a-z]/i.test(segment)).length;
  if (!words.length || !sentences) throw new Error('Enter English prose to estimate readability.');
  const syllables = words.reduce((sum, word) => {
    const stem = word.replace(/'s$/, '').replace(/([^aeiou])e$/, '$1');
    return sum + Math.max(1, (stem.match(/[aeiouy]+/g) || []).length);
  }, 0);
  const length = words.length / sentences;
  const complexity = syllables / words.length;
  return {
    words: words.length,
    sentences,
    ease: 206.835 - 1.015 * length - 84.6 * complexity,
    grade: 0.39 * length + 11.8 * complexity - 15.59
  };
}

export const formulas = [
  ['Sum a column', '=SUM(B2:B10)', 'Adds numeric values in B2 through B10.'],
  ['Average a column', '=AVERAGE(B2:B10)', 'Averages numbers in B2 through B10; blanks are ignored and zeros count.'],
  ['Count completed rows', '=COUNTIF(C2:C10,"Done")', 'Counts cells in column C that match Done.'],
  ['Check a threshold', '=IF(B2>=100,"Met","Below")', 'Returns Met when B2 is at least 100, otherwise Below.'],
  ['Round to two decimals', '=ROUND(B2,2)', 'Rounds the numerical value in B2, not just its display.']
];

export function frequentWords(text) {
  if (text.length > 20000) throw new Error('Use no more than 20,000 characters.');
  const words = text.toLowerCase().match(/[a-z]+(?:'[a-z]+)?/g) || [];
  const counts = new Map();
  for (const word of words) counts.set(word, (counts.get(word) || 0) + 1);
  return [...counts].sort(([a, x], [b, y]) => y - x || a.localeCompare(b, 'en'))
    .slice(0, 5).map(([word, count]) => ({ word, count, percent: count / words.length * 100 }));
}

export function formatFormula(index, separator) {
  if (!formulas[index] || ![',', ';'].includes(separator)) throw new Error('Choose a formula and separator.');
  return formulas[index][1].replaceAll(',', separator);
}

const brandStyles = {
  classic: { suffixes: ['Studio', 'Works', 'Guild', 'House'], slogans: ['Built with care.', 'Make good work last.', 'Details make the difference.', 'Craft you can count on.'] },
  modern: { suffixes: ['Lab', 'Stack', 'Grid', 'Signal'], slogans: ['Make room for what matters.', 'Less friction. More progress.', 'Start simple. Go further.', 'A clearer way forward.'] }
};

export function brandIdeas(keyword, style) {
  const subject = keyword.trim().replace(/\s+/g, ' ');
  if (!subject || subject.length > 40) throw new Error('Enter a topic from 1 to 40 characters.');
  if (!Object.hasOwn(brandStyles, style)) throw new Error('Choose a style.');
  const { suffixes, slogans } = brandStyles[style];
  return suffixes.map((suffix, index) => ({ name: subject + ' ' + suffix, slogan: slogans[index] }));
}
