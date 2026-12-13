import {calculateBusiness} from './business-calculators.mjs';
const form = document.querySelector('#exactToolForm');
if (form?.dataset.businessTool) {
  document.documentElement.dataset.toolCategory = 'calculator';
  const status = form.querySelector('#toolStatus'), output = form.querySelector('#businessResult');
  const copy = form.querySelector('[data-business-copy]'), download = form.querySelector('[data-business-download]');
  let text = '', url;
  const clear = () => { text = ''; output.replaceChildren(); copy.disabled = true; download.hidden = true; download.removeAttribute('href'); if (url) URL.revokeObjectURL(url); url = undefined; };
  form.addEventListener('input', () => {clear(); status.textContent = 'Values changed. Calculate to update the result.';});
  form.addEventListener('submit', event => {
    event.preventDefault(); clear();
    try {
      const result = calculateBusiness(form.dataset.businessTool, Object.fromEntries(new FormData(form)));
      const formatter = new Intl.NumberFormat(document.documentElement.lang || 'en', {maximumFractionDigits: 6});
      for (const [label, value] of Object.entries(result)) {
        const dt = document.createElement('dt'), dd = document.createElement('dd');
        dt.textContent = label; dd.textContent = formatter.format(value); output.append(dt, dd);
      }
      text = Object.entries(result).map(([label,value]) => `${label}: ${formatter.format(value)}`).join('\n');
      const csv = 'Metric,Value\r\n' + Object.entries(result).map(([label,value]) => `"${label}",${value}`).join('\r\n');
      url = URL.createObjectURL(new Blob([csv], {type:'text/csv;charset=utf-8'})); download.href = url; download.hidden = false; copy.disabled = false;
      status.textContent = 'Calculated. Monetary inputs must use the same currency and reporting period.';
      window.dispatchEvent(new CustomEvent('formatnest:tool-complete',{detail:{tool:form.dataset.businessTool}}));
    } catch (error) {status.textContent = error.message; window.dispatchEvent(new CustomEvent('formatnest:tool-failed',{detail:{tool:form.dataset.businessTool,message:error.message}}));}
  });
  copy.addEventListener('click', async () => {try {await navigator.clipboard.writeText(text);window.dispatchEvent(new CustomEvent('formatnest:output-action',{detail:{action:'copy'}})); status.textContent = 'Result copied.';} catch {status.textContent = 'Clipboard unavailable. Select the result text to copy it.';}});
  form.addEventListener('reset', () => {clear();status.textContent = 'Example values restored. Calculate to see the result.';});
  form.querySelector('[data-business-print]').addEventListener('click', () => window.print());
  window.addEventListener('pagehide', clear);
}
