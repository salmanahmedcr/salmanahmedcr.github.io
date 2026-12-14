import { downloadBlob } from '../../tabular-export.mjs';

const section=document.createElement('section');
section.id='mp3-metadata';
section.className='section tool-guide-section';
section.innerHTML=`<h2>Remove MP3 metadata tags</h2><p>Remove ID3v1 or opt in to removing supported leading ID3v2.3 and ID3v2.4 tags, including any artwork they contain. Audio frames are not re-encoded or uploaded.</p>
<form class="exact-tool-card"><label>MP3 file (up to 20 MB)<input type="file" accept=".mp3,audio/mpeg" required></label><label class="checkbox-field"><input type="checkbox" name="id3v2"> Also remove the leading ID3v2 tag and any artwork it contains</label><div class="tool-actions"><button class="button primary">Remove selected tags</button><button class="button secondary" type="button" data-save disabled>Download MP3</button></div><output role="status"></output></form>`;
document.querySelector('main').append(section);
const form=section.querySelector('form'), input=form.querySelector('input'), save=form.querySelector('[data-save]'), status=form.querySelector('output');
let revision=0, output;
function reset(){revision++;output=undefined;save.disabled=true;status.textContent='';}
input.onchange=reset;
form.elements.id3v2.onchange=reset;
form.onsubmit=async event=>{
  event.preventDefault();reset();
  const file=input.files[0], current=revision, includeId3v2=form.elements.id3v2.checked;
  if(!file || file.size>20*1024*1024){status.textContent='Choose an MP3 file of at most 20 MB.';return;}
  status.textContent='Checking MP3 locally...';
  try{
    const {removeMp3Id3v1}=await import('./mp3-id3v1.mjs');
    const result=removeMp3Id3v1(new Uint8Array(await file.arrayBuffer()),{includeId3v2});
    if(current!==revision)return;
    if(!result.removed){status.textContent='No selected tags found. Nothing was exported.';return;}
    output=new Blob([result.bytes],{type:'audio/mpeg'});save.disabled=false;
    const removed=[result.removedId3v1?'ID3v1':null,result.removedId3v2?'ID3v2':null].filter(Boolean).join(' and ');
    status.textContent=`${removed} removed. Audio frames were not re-encoded.`;
  }catch(error){if(current===revision)status.textContent=error.message;}
};
save.onclick=()=>{if(output)downloadBlob(output,'metadata-edited.mp3');};
