import { downloadBlob } from '../../tabular-export.mjs';

const section=document.createElement('section');
section.className='section tool-guide-section';
section.id='flac-metadata';
section.innerHTML=`<h2>Remove FLAC comment tags</h2><p>Remove Vorbis comments from a native FLAC file without re-encoding. Artwork and other supported metadata are kept. Ogg FLAC and application-specific blocks are not supported.</p>
<form class="exact-tool-card"><label>FLAC file (up to 20 MB)<input type="file" accept=".flac,audio/flac,audio/x-flac" required></label><div class="tool-actions"><button class="button primary">Remove FLAC comments</button><button class="button secondary" type="button" data-save disabled>Download FLAC</button></div><output role="status"></output></form>`;
document.querySelector('main').append(section);
const form=section.querySelector('form'), input=form.querySelector('input'), save=form.querySelector('[data-save]'), status=form.querySelector('output');
let revision=0,output;
function clear(){revision++;output=undefined;save.disabled=true;status.textContent='';}
input.onchange=clear;
form.onsubmit=async event=>{
  event.preventDefault();clear();
  const file=input.files[0], current=revision;
  if(!file || file.size>20*1024*1024){status.textContent='Choose a FLAC file of at most 20 MB.';return;}
  status.textContent='Checking FLAC locally...';
  try{
    const { removeFlacComments }=await import('./flac-comments.mjs');
    const result=removeFlacComments(new Uint8Array(await file.arrayBuffer()));
    if(current!==revision)return;
    if(!result.removed){status.textContent='No Vorbis comments found. Nothing was exported.';return;}
    output=new Blob(result.parts,{type:'audio/flac'});save.disabled=false;
    status.textContent='Vorbis comments removed. Audio frames were not re-encoded.';
  }catch(error){if(current===revision)status.textContent=error.message;}
};
save.onclick=()=>{if(output)downloadBlob(output,'comments-removed.flac');};
