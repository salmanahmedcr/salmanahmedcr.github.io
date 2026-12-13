import { captionExport } from './creator-captions.mjs';
import { downloadBlob } from './tabular-export.mjs';

const section = document.createElement('section');
section.className = 'section tool-guide-section';
section.id = 'audio-to-text';
section.innerHTML = `<h2>Audio to Text and Captions</h2><p>Transcribe English audio in this browser. First use downloads about 41 MB of model weights plus runtime files. Your audio is not uploaded. Review automatic captions before publishing.</p>
<form class="exact-tool-card"><label>Audio file (up to 25 MB and 2 minutes)<input name="source" type="file" accept="audio/*,.m4a,.mp3,.wav,.ogg,.flac" required></label>
<div class="tool-actions"><button class="button primary">Transcribe audio</button><button class="button secondary" type="button" data-cancel disabled>Cancel</button></div>
<output role="status"></output><label>Transcript<textarea rows="6" readonly></textarea></label>
<div class="tool-actions">${['txt','srt','vtt'].map(format=>`<button class="button secondary" type="button" data-format="${format}" disabled>Download ${format.toUpperCase()}</button>`).join('')}</div></form>`;
document.querySelector('main').append(section);
const form=section.querySelector('form'), source=form.elements.source, status=form.querySelector('output');
const start=form.querySelector('[type=submit],button'), cancel=form.querySelector('[data-cancel]');
const result=form.querySelector('textarea'), exports=form.querySelectorAll('[data-format]');
const OfflineDecoder=globalThis.OfflineAudioContext || globalThis.webkitOfflineAudioContext;
if (!OfflineDecoder || !globalThis.Worker) {
  source.disabled=true; start.disabled=true;
  status.textContent='Local audio decoding is not available in this browser. Try a current Chrome or Firefox browser.';
}
let worker, generation=0, chunks, duration, deadline;
function stop(message='') {
  generation++; clearTimeout(deadline); worker?.terminate(); worker=undefined;
  start.disabled=false; cancel.disabled=true; status.textContent=message;
}
function clear() {
  chunks=undefined; result.value=''; exports.forEach(button=>{button.disabled=true;});
}
cancel.onclick=()=>{stop('Transcription cancelled.');clear();};
source.onchange=()=>{stop();clear();};
addEventListener('pagehide',()=>stop());
form.onsubmit=async event=>{
  event.preventDefault();
  if (!OfflineDecoder || !globalThis.Worker) return;
  stop(); clear();
  const file=source.files[0];
  if (!file || file.size>25*1024*1024) {status.textContent='Choose an audio file under 25 MB.';return;}
  const current=generation;
  start.disabled=true; cancel.disabled=false; status.textContent='Reading audio locally...';
  try {
    const decoder=new OfflineDecoder(1,1,16000);
    const audio=await decoder.decodeAudioData(await file.arrayBuffer());
    if (current!==generation) return;
    if (audio.duration>120 || !audio.length) throw new Error('Choose an audio file no longer than 2 minutes.');
    duration=audio.duration;
    const pcm=new Float32Array(audio.length);
    for (let channel=0;channel<audio.numberOfChannels;channel++) {
      const samples=audio.getChannelData(channel);
      for (let i=0;i<pcm.length;i++) pcm[i]+=samples[i]/audio.numberOfChannels;
    }
    worker=new Worker(new URL('./creator-transcribe-worker.mjs',import.meta.url),{type:'module'});
    status.textContent='Preparing the local speech model...';
    deadline=setTimeout(()=>stop('Transcription timed out. Try a shorter file.'),300000);
    worker.onerror=()=>stop('The local speech worker failed to start.');
    worker.onmessage=({data})=>{
      if (current!==generation) return;
      if (data.error) {stop(data.error);return;}
      if (data.working) {status.textContent='Transcribing on your device...';return;}
      if (Number.isFinite(data.progress)) {status.textContent=`Loading model files (${Math.round(data.progress)}% of current file)...`;return;}
      if (!Array.isArray(data.chunks)) return;
      chunks=data.chunks; result.value=captionExport(chunks,duration,'txt').trim();
      exports.forEach(button=>{button.disabled=!result.value;});
      stop(result.value?'Transcript ready. Review before publishing.':'No timed speech was detected.');
    };
    worker.postMessage(pcm.buffer,[pcm.buffer]);
  } catch(error) {if(current===generation) stop(error instanceof DOMException ? 'Your browser could not decode this audio file.' : error.message);}
};
exports.forEach(button=>{button.onclick=()=>{
  if (!chunks) return;
  const format=button.dataset.format;
  downloadBlob(new Blob([captionExport(chunks,duration,format)],{type:format==='vtt'?'text/vtt':'text/plain'}),`transcript.${format}`);
};});
