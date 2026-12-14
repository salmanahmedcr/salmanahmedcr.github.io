import {inspectPngPrompt} from './png-prompt.mjs';
import {downloadBlob} from '../../tabular-export.mjs';

const section=document.createElement('section');
section.id='png-prompt-viewer';section.className='section tool-guide-section';
section.innerHTML=`<h2>PNG Prompt &amp; Workflow Viewer</h2><p>Read embedded prompt, workflow and parameters fields from supported static PNG files. Missing fields do not establish how an image was made.</p><form class="exact-tool-card"><label>PNG file (up to 10 MB)<input type="file" accept=".png,image/png" required></label><div class="tool-actions"><button class="button primary">Inspect PNG prompts</button><button class="button secondary" type="button" data-save disabled>Download fields as JSON</button></div><output role="status"></output><label>Embedded fields<textarea rows="8" readonly></textarea></label></form>`;
document.querySelector('main').append(section);
const form=section.querySelector('form'), input=form.querySelector('input'), result=form.querySelector('textarea'), status=form.querySelector('output'), save=form.querySelector('[data-save]');
let revision=0;
function reset(){revision++;result.value='';status.textContent='';save.disabled=true;}
input.onchange=reset;
form.onsubmit=async event=>{
  event.preventDefault();reset();const current=revision,file=input.files[0];
  if(!file||file.size>10*1024*1024){status.textContent='Choose a PNG of at most 10 MB.';return;}
  try{const fields=await inspectPngPrompt(new Uint8Array(await file.arrayBuffer()));if(current!==revision)return;
    if(fields.length){result.value=JSON.stringify(fields,null,2);save.disabled=false;}
    status.textContent=fields.length?`${fields.length} matching fields found.`:'No supported prompt or workflow fields found.';
  }catch(error){if(current===revision)status.textContent=error.message;}
};
save.onclick=()=>{if(result.value)downloadBlob(new Blob([result.value],{type:'application/json'}),'png-prompt-fields.json');};
