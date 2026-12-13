import { downloadBlob } from './tabular-export.mjs';

const section=document.createElement('section');
section.id='shorts-editor';
section.className='section tool-guide-section';
section.innerHTML=`<h2>9:16 Shorts Editor</h2><p>Trim a local video and crop it to 720 × 1280. Select 2.5 to 60 seconds. Keep this tab visible during export.</p>
<form class="exact-tool-card"><label>Video file (up to 100 MB)<input name="source" type="file" accept="video/*,.mp4,.webm,.mov" required></label>
<video playsinline preload="metadata" hidden></video>
<canvas width="720" height="1280" aria-label="Portrait crop preview" style="display:block;width:min(100%,240px);height:auto;background:#171717;margin:12px auto"></canvas>
<div class="workspace-settings"><label>Start (seconds)<input name="from" type="number" min="0" step="0.01" value="0" required></label>
<label>End (seconds)<input name="to" type="number" min="0" step="0.01" required></label>
<label>Crop position<input name="position" type="range" min="0" max="100" value="50"></label></div>
<div class="tool-actions"><button class="button primary" disabled>Export clip</button><button class="button secondary" type="button" data-cancel disabled>Cancel</button><button class="button secondary" type="button" data-download disabled>Download clip</button></div>
<progress aria-label="Export progress" max="1" value="0"></progress><output role="status"></output></form>`;
document.querySelector('main').append(section);
const form=section.querySelector('form'), video=form.querySelector('video'), canvas=form.querySelector('canvas');
const {source,from,to,position}=form.elements;
const start=form.querySelector('button'), cancel=form.querySelector('[data-cancel]'), download=form.querySelector('[data-download]');
const progress=form.querySelector('progress'), status=form.querySelector('output'), ctx=canvas.getContext('2d');
const mime=globalThis.MediaRecorder && ['video/webm;codecs=vp8,opus','video/mp4','video/webm'].find(type=>MediaRecorder.isTypeSupported(type));
const supported=Boolean(mime && canvas.captureStream && (video.captureStream || globalThis.AudioContext));
let url, recorder, capture, sourceStream, graph, audioContext, mediaSource, frame, timer, output, stopped, end;
if (!supported) {
  source.disabled=true;
  status.textContent='Local video export is not available in this browser. Try a current Chrome or Firefox browser.';
}
function draw() {
  if (video.readyState<2) return;
  const w=video.videoWidth,h=video.videoHeight,ratio=9/16,anchor=Number(position.value)/100;
  const cw=Math.min(w,h*ratio),ch=Math.min(h,w/ratio);
  ctx.drawImage(video,(w-cw)*anchor,(h-ch)*anchor,cw,ch,0,0,720,1280);
}
function controls(busy) {
  for (const control of [source,from,to,position]) control.disabled=busy;
  cancel.disabled=!busy;
  start.disabled=busy || !supported || !Number.isFinite(video.duration);
}
function finish(interrupted) {
  stopped ||= interrupted;
  clearTimeout(timer); cancelAnimationFrame(frame); video.pause();
  if (recorder?.state==='recording') recorder.stop();
}
cancel.onclick=()=>{status.textContent='Export cancelled.';finish(true);};
source.onchange=()=>{
  if(url) URL.revokeObjectURL(url);
  output=undefined;download.disabled=true;start.disabled=true;progress.value=0;
  video.removeAttribute('src'); video.load(); url=undefined;
  const file=source.files[0];
  if(!file || file.size>100*1024*1024){status.textContent='Choose a video under 100 MB.';return;}
  url=URL.createObjectURL(file);video.src=url;status.textContent='Opening video locally...';
};
video.onloadeddata=()=>{
  if(!video.videoWidth || !Number.isFinite(video.duration)){status.textContent='Your browser could not read this video.';return;}
  from.value='0';to.value=String(Math.floor(Math.min(60,video.duration)*100)/100);
  controls(false); draw(); status.textContent=`Choose up to 60 seconds. Export format: ${mime?.includes('mp4')?'MP4':'WebM'}.`;
};
video.onerror=()=>{start.disabled=true;if(url)status.textContent='Your browser could not decode this video.';};
from.onchange=()=>{if(Number.isFinite(video.duration) && Number(from.value)<video.duration) video.currentTime=Number(from.value);};
video.onseeked=draw;position.oninput=draw;
form.onsubmit=async event=>{
  event.preventDefault();
  if (!supported) return;
  const begin=Number(from.value);end=Number(to.value);
  if(!(begin>=0 && end<=video.duration && end-begin>=2.5-1e-6 && end-begin<=60+1e-6)){status.textContent='Choose a valid clip range between 2.5 and 60 seconds.';return;}
  controls(true); output=undefined;download.disabled=true;progress.value=0;stopped=false;
  status.textContent='Preparing export...';
  const clean=()=>{capture?.getTracks().forEach(track=>track.stop());sourceStream?.getTracks().forEach(track=>track.stop());graph?.stream.getTracks().forEach(track=>track.stop());if(graph)mediaSource?.disconnect(graph);capture=sourceStream=graph=recorder=undefined;controls(false);};
  try {
    if (!video.captureStream) {
      audioContext ||= new AudioContext();
      await audioContext.resume();
      mediaSource ||= audioContext.createMediaElementSource(video);
    }
    if(Math.abs(video.currentTime-begin)>0.01) {
      const seek=new Promise((resolve,reject)=>{const id=setTimeout(()=>{video.removeEventListener('seeked',done);reject(new Error('Could not seek.'));},5000);function done(){clearTimeout(id);resolve();}video.addEventListener('seeked',done,{once:true});});
      video.currentTime=begin;await seek;
    }
    if(stopped){clean();return;}
    canvas.scrollIntoView({block:'center'});
    draw();capture=canvas.captureStream(30);
    if(video.captureStream) sourceStream=video.captureStream();
    else {graph=audioContext.createMediaStreamDestination();mediaSource.connect(graph);}
    for(const track of (sourceStream || graph.stream).getAudioTracks()) capture.addTrack(track);
    const packets=[];
    recorder=new MediaRecorder(capture,{mimeType:mime,videoBitsPerSecond:3500000});
    recorder.ondataavailable=event=>{if(event.data.size)packets.push(event.data);};
    recorder.onerror=()=>{status.textContent='This browser could not record the clip.';finish(true);};
    recorder.onstop=()=>{
      if(!stopped && packets.length){output=new Blob(packets,{type:recorder.mimeType});download.disabled=false;progress.value=1;status.textContent='Clip ready to download.';}
      else if(!stopped)status.textContent='No video was recorded.';
      clean();
    };
    recorder.start(250); await video.play();
    if(stopped)return;
    status.textContent='Recording the cropped clip locally...';
    timer=setTimeout(()=>{status.textContent='Export stalled. Stay on this tab and try again.';finish(true);},(end-begin+8)*1000);
    const tick=()=>{if(video.currentTime>=end || video.ended){finish(false);return;}draw();capture.getVideoTracks()[0]?.requestFrame?.();progress.value=Math.max(0,(video.currentTime-begin)/(end-begin));frame=requestAnimationFrame(tick);};tick();
  } catch {status.textContent='This browser could not export the clip.';if(recorder?.state==='recording')finish(true);else clean();}
};
download.onclick=()=>{if(output)downloadBlob(output,`shorts-9x16.${output.type.includes('mp4')?'mp4':'webm'}`);};
addEventListener('pagehide',()=>{finish(true);if(url)URL.revokeObjectURL(url);audioContext?.close();});
