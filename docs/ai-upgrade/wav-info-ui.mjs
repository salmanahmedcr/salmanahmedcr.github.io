const section = document.createElement('section');
section.id = 'wav-metadata';
section.className = 'section tool-guide-section';
section.innerHTML = `<h2>Remove WAV INFO tags</h2><p>Remove RIFF INFO tags from standard PCM WAV files without re-encoding audio. This does not scan the audio for spoken information or handle Broadcast WAV, compressed WAV, or other metadata systems.</p>
<form class="exact-tool-card"><label>PCM WAV file (up to 20 MB) <input type="file" accept=".wav,audio/wav,audio/x-wav" required></label>
<div class="tool-actions"><button class="button primary">Remove INFO tags</button><a class="button secondary" hidden>Download WAV</a></div><output aria-live="polite"></output></form>`;
document.querySelector('main').append(section);
const form = section.querySelector('form'), input = form.querySelector('input');
const download = form.querySelector('a'), status = form.querySelector('output');
let generation = 0, href;
function reset() {
  generation++;
  if (href) URL.revokeObjectURL(href);
  href = undefined;
  download.hidden = true;
  download.removeAttribute('href');
  status.textContent = '';
}
input.addEventListener('change', reset);
addEventListener('pagehide', reset);
form.addEventListener('submit', async event => {
  event.preventDefault();
  reset();
  const current = generation, file = input.files[0];
  if (!file || file.size > 20 * 1024 * 1024) { status.textContent = 'Choose a WAV file of at most 20 MB.'; return; }
  status.textContent = 'Checking WAV locally...';
  try {
    const { removeWavInfo } = await import('./wav-info.mjs');
    const result = removeWavInfo(new Uint8Array(await file.arrayBuffer()));
    if (current !== generation) return;
    if (!result.removed) { status.textContent = 'No INFO tags found. Nothing was exported.'; return; }
    href = URL.createObjectURL(new Blob(result.parts, {type:'audio/wav'}));
    download.href = href;
    download.download = 'info-removed.wav';
    download.hidden = false;
    status.textContent = 'INFO tags removed. Audio samples were not re-encoded.';
  } catch (error) {
    if (current === generation) status.textContent = error.message;
  }
});
