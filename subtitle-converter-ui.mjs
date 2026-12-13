import {convertSubtitles} from './subtitle-converter.mjs';
import {downloadBlob} from './tabular-export.mjs';

const section=document.createElement('section');
section.id='subtitle-converter';
section.className='section tool-guide-section';
section.classList.add('google-anno-skip');
section.innerHTML=`<h2>Subtitle Converter</h2><p>Convert SRT or WebVTT to SRT, WebVTT, or transcript text. Cue timing and line breaks are kept in subtitle exports. Styling, positioning and cue IDs are not retained.</p>
<form class="exact-tool-card"><label>Subtitle file (optional)<input type="file" accept=".srt,.vtt"></label><label>Subtitle text<textarea name="source" rows="6" maxlength="500000" required></textarea></label><label>Output format<select name="format"><option value="srt">SRT</option><option value="vtt">WebVTT</option><option value="txt">Transcript text</option></select></label><div class="tool-actions"><button class="button primary">Convert subtitles</button><button class="button secondary" type="button" data-save disabled>Download result</button></div><output role="status"></output><label>Converted subtitles<textarea name="result" rows="6" readonly></textarea></label></form>`;
document.querySelector('main').append(section);
const form=section.querySelector('form'), file=form.querySelector('input'), source=form.elements.source, format=form.elements.format, result=form.elements.result, status=form.querySelector('output'), save=form.querySelector('[data-save]');
let revision=0;
let inputSnapshot='';
function snapshot(){return JSON.stringify([source.value,format.value,offset.value]);}
function invalidate(){const next=snapshot();if(next!==inputSnapshot){inputSnapshot=next;clear();}}
const offsetLabel=document.createElement('label');
offsetLabel.textContent='Timing offset (milliseconds; use a negative number for earlier captions)';
const offset=document.createElement('input');
Object.assign(offset,{type:'number',min:'-86400000',max:'86400000',step:'1',value:'0'});
offsetLabel.append(offset);
form.querySelector('.tool-actions').before(offsetLabel);
offset.oninput=invalidate;
const resetButton=document.createElement('button');
Object.assign(resetButton,{type:'reset',className:'button secondary',textContent:'Reset'});
form.querySelector('.tool-actions').append(resetButton);
form.onreset=clear;
function clear(){revision++;result.value='';save.disabled=true;status.textContent='';}
source.oninput=invalidate;format.onchange=invalidate;
file.onchange=async()=>{
  clear();source.value='';
  const current=revision, selected=file.files[0];
  if(!selected)return;
  if(selected.size>2*1024*1024){status.textContent='Choose a subtitle file under 2 MB.';return;}
  try{const text=await selected.text();if(current===revision){if(text.length>500000)throw new Error('Use at most 500,000 characters.');source.value=text;}}
  catch(error){if(current===revision)status.textContent=error.message;}
};
form.onsubmit=event=>{
  event.preventDefault();clear();inputSnapshot=snapshot();
  try{const converted=convertSubtitles(source.value,format.value,Number(offset.value));result.value=converted.text;save.disabled=false;status.textContent=`${converted.count} cues converted.${converted.skipped?' WebVTT notes or settings were omitted.':''}`;}
  catch(error){status.textContent=error.message;}
};
save.onclick=()=>{if(result.value)downloadBlob(new Blob([result.value],{type:format.value==='vtt'?'text/vtt':'text/plain'}),`subtitles.${format.value}`);};
