import { cleanText, compareDocuments, previewPlainPhrases, repeatedOpenings } from './text-review.mjs';

for (const form of document.querySelectorAll('[data-text-review]')) {
  const status = form.querySelector('output');
  const result = form.querySelector('[name=result]');
  const copy = form.querySelector('[data-copy]');
  const clear = () => {
    status.textContent = '';
    result.value = '';
    copy.disabled = true;
  };
  form.addEventListener('input', clear);
  form.addEventListener('submit', event => {
    event.preventDefault();
    clear();
    try {
      if (form.dataset.textReview === 'clean') {
        const { text, changes } = cleanText(form.elements.first.value);
        result.value = text;
        status.textContent = changes.join('; ') || 'No changes needed.';
      } else if (form.dataset.textReview === 'patterns') {
        if (!Intl.Segmenter) throw new Error('This tool requires a newer browser.');
        const openings = repeatedOpenings(form.elements.first.value);
        result.value = openings.map(([word, count]) => `${word}: ${count}`).join('\n');
        status.textContent = openings.length ? `Showing ${openings.length} repeated openings.` : 'No repeated openings found.';
      } else if (form.dataset.textReview === 'phrasing') {
        const { text, matches } = previewPlainPhrases(form.elements.first.value, form.elements.tone.value);
        result.value = matches.length ? text : '';
        status.textContent = matches.length ? `${matches.length} phrase replacements in this preview. Review the result before copying.` : 'No phrases matched these rules.';
      } else {
        if (!Intl.Segmenter) throw new Error('Sentence comparison requires a newer browser.');
        const match = compareDocuments(form.elements.first.value, form.elements.second.value);
        result.value = match.examples.join('\n\n');
        status.textContent = `Matched sentences: ${match.firstMatched} of ${match.firstTotal} in A; ${match.secondMatched} of ${match.secondTotal} in B. Showing up to 25 distinct examples.`;
      }
      copy.disabled = !result.value;
    } catch (error) {
      status.textContent = error.message;
    }
  });
  copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText(result.value);
      status.textContent += ' Result copied.';
    } catch {
      result.select();
      status.textContent += ' Copy the selected result manually.';
    }
  };
}
