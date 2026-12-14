const section = document.createElement('section');
section.className = 'section tool-guide-section';
section.innerHTML = `<h2>Review PNG, JPEG and GIF metadata</h2><p>Review selected PNG fields or remove comments from supported JPEG and GIF files. Your original is not overwritten.</p>
<h3>What this does not remove</h3><p>EXIF, color profiles and other text keys are kept. This tool does not detect or remove invisible pixel watermarks. Recognized Content Credentials chunks are rejected. Follow applicable platform and disclosure rules.</p>
<form class="exact-tool-card" id="png-privacy"><label>Choose a static PNG, JPEG, GIF or WebP <input type="file" accept=".png,.jpg,.jpeg,.gif,.webp,image/png,image/jpeg,image/gif,image/webp" required></label>
<fieldset><legend>Detected fields</legend><div data-fields></div></fieldset>
<div class="tool-actions"><button class="button primary">Scan image</button><button class="button secondary" type="button" data-remove disabled>Remove selected fields</button></div>
<output aria-live="polite"></output><div data-download></div></form>`;
document.querySelector('main').append(section);
const form = section.querySelector('form'), input = form.querySelector('input');
const fields = form.querySelector('[data-fields]'), status = form.querySelector('output');
const download = form.querySelector('[data-download]'), remove = form.querySelector('[data-remove]');
let worker, url, deadline;
function clear() {
  clearTimeout(deadline);
  worker?.terminate();
  worker = undefined;
  if (url) URL.revokeObjectURL(url);
  url = undefined;
  download.replaceChildren();
}
input.onchange = () => {
  clear();
  fields.replaceChildren();
  status.textContent = '';
  remove.disabled = true;
};
addEventListener('pagehide', clear);
async function run(keys) {
  clear();
  remove.disabled = true;
  const file = input.files[0];
  if (!file || file.size > 10 * 1024 * 1024) {
    status.textContent = 'Choose a PNG, JPEG, GIF or WebP of at most 10 MB.';
    return;
  }
  status.textContent = 'Checking PNG locally...';
  try {
    worker = new Worker(new URL('./png-privacy-worker.mjs', import.meta.url), { type: 'module' });
  } catch {
    status.textContent = 'Local PNG scanning could not start. Try a current browser.';
    return;
  }
  const current = worker;
  current.onerror = () => {
    if (worker !== current) return;
    clear();
    status.textContent = 'Local PNG scanning failed. Nothing was exported.';
  };
  deadline = setTimeout(() => {
    clear();
    status.textContent = 'PNG verification timed out. Try a smaller image.';
  }, 15000);
  worker.onmessage = async ({ data }) => {
    if (worker !== current) return;
    current.terminate();
    if (data.error) { clear(); status.textContent = data.error; return; }
    const extension = data.jpeg ? 'jpg' : data.gif ? 'gif' : data.webp ? 'webp' : 'png';
    const candidate = URL.createObjectURL(new Blob([data.buffer], { type: data.jpeg ? 'image/jpeg' : `image/${extension}` }));
    try {
      const image = new Image();
      await new Promise((resolve, reject) => {
        image.onload = resolve;
        image.onerror = reject;
        image.src = candidate;
      });
      const same = image.naturalWidth === data.width && image.naturalHeight === data.height;
      const rotated = (data.jpeg || data.webp) && image.naturalWidth === data.height && image.naturalHeight === data.width;
      if (!same && !rotated) throw new Error();
    } catch {
      if (worker === current) { clear(); status.textContent = 'The PNG could not be decoded. Nothing was exported.'; }
      URL.revokeObjectURL(candidate);
      return;
    }
    if (worker !== current || !data.edited) URL.revokeObjectURL(candidate);
    if (worker !== current) return;
    clearTimeout(deadline);
    if (data.edited) {
      url = candidate;
      const link = document.createElement('a');
      link.className = 'button secondary';
      link.href = url;
      link.download = `metadata-edited.${extension}`;
      link.textContent = `Download edited ${data.jpeg ? 'JPEG' : data.webp ? 'WebP' : extension.toUpperCase()}`;
      download.append(link);
      status.textContent = `Detected fields: ${data.before.length} before, ${data.after.length} after. Remaining: ${data.after.map(field => field.key).join(', ') || 'none detected'}.`;
      remove.disabled = false;
      return;
    }
    if (keys.length) {
      remove.disabled = !data.before.some(field => field.removable);
      status.textContent = 'No selected fields were removed. Nothing was exported.';
      return;
    }
    for (const { key, type, removable } of data.before) {
      const label = document.createElement('label'), box = document.createElement('input');
      box.type = 'checkbox';
      box.value = key;
      box.checked = removable;
      box.disabled = !removable;
      label.append(box, ' ' + key + ' (' + type + ')' + (removable ? '' : ' - kept'));
      fields.append(label);
    }
    remove.disabled = !data.before.some(field => field.removable);
    status.textContent = data.before.length ? 'Review the detected fields.' : 'No supported PNG metadata fields detected.';
  };
  try {
    const buffer = await file.arrayBuffer();
    if (worker === current) current.postMessage({ buffer, remove: keys }, [buffer]);
  } catch {
    if (worker === current) { clear(); status.textContent = 'Could not read the selected PNG.'; }
  }
}
form.onsubmit = event => { event.preventDefault(); fields.replaceChildren(); run([]); };
remove.onclick = () => {
  const keys = [...fields.querySelectorAll('input:checked:not(:disabled)')].map(box => box.value);
  if (keys.length) run(keys);
  else status.textContent = 'Select at least one field.';
};
