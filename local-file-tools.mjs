export function mountLocalFiles(form,slug){
 const zip=slug==='files-to-zip',input=form.querySelector('input[type=file]'),button=form.querySelector('button[type=submit]'),download=form.querySelector('#toolDownload'),status=form.querySelector('#toolStatus');
 form.dataset.dedicatedWorkspace='local-files';input.multiple=zip;input.accept=zip?'':'.pdf,application/pdf';
 form.querySelectorAll('.tool-converter-grid,.quick-settings,.advanced-settings,.format-recommendation').forEach(e=>e.remove());
 button.textContent=zip?'Create ZIP':'Remove document metadata';
 const note=document.createElement('p');note.className='tool-helper';note.textContent=zip?'Stored ZIP archive: up to 100 files, 50 MB each, 100 MB total. Duplicate filenames are renamed. Files stay on your device; ZIP packaging does not guarantee a smaller size.':'Removes standard document Info and catalog XMP metadata locally. Up to 20 MB and 200 pages. Not a redaction or privacy sanitizer: annotations, attachments and embedded image metadata may remain. Saving invalidates digital signatures.';input.closest('label').after(note);
 const cancel=document.createElement('button');cancel.type='button';cancel.className='button secondary';cancel.textContent='Cancel';cancel.hidden=true;button.after(cancel);
 status.setAttribute('role','status');status.setAttribute('aria-live','polite');
 let worker,url,timer,generation=0;
 const clear=()=>{if(url)URL.revokeObjectURL(url);url=null;download.removeAttribute('href');download.classList.add('disabled');};
 const finish=()=>{worker?.terminate();worker=null;clearTimeout(timer);input.disabled=false;button.disabled=false;cancel.hidden=true;};
 const stop=()=>{generation++;finish();clear();};
 input.addEventListener('change',()=>{clear();status.textContent=input.files.length?`${input.files.length} file(s) selected.`:'Choose files.';});
 cancel.onclick=()=>{stop();status.textContent='Cancelled. Source files are preserved.';};
 form.addEventListener('submit',async event=>{
  event.preventDefault();if(worker)return;clear();const files=[...input.files];
  if(!files.length){status.textContent='Choose a file first.';return;}
  if(files.length>(zip?100:1)||files.some(f=>f.size>(zip?50:20)*1024*1024)||files.reduce((n,f)=>n+f.size,0)>100*1024*1024){status.textContent='Selected files exceed the stated limits.';return;}
  const id=++generation;
  try{
   button.disabled=true;input.disabled=true;cancel.hidden=false;
   worker=new Worker('/local-files-worker.mjs',{type:'module'});
   timer=setTimeout(()=>{stop();status.textContent='Processing timed out. Try fewer or smaller files.';},60000);
   worker.onerror=()=>{stop();status.textContent='Unable to process the file. Check its format and try again.';};
   worker.onmessage=({data})=>{
    if(id!==generation)return;
    finish();if(!data.ok){clear();status.textContent=data.error;return;}
    const blob=new Blob([data.bytes],{type:zip?'application/zip':'application/pdf'});url=URL.createObjectURL(blob);download.href=url;download.download=zip?'formatnest-files.zip':files[0].name.replace(/\.pdf$/i,'')+'-metadata-removed.pdf';download.classList.remove('disabled');status.textContent=`${zip?'ZIP created':'Standard document metadata removed'}. Output ${(blob.size/1024).toFixed(1)} KB. Review before use.`;
    window.dispatchEvent(new CustomEvent('formatnest:tool-complete',{detail:{tool:slug,bytes:blob.size}}));
   };
   const payload=[];
   for(const [index,file]of files.entries()){
    status.textContent=`Reading file ${index+1} of ${files.length}...`;const bytes=new Uint8Array(await file.arrayBuffer());if(id!==generation)return;payload.push({name:file.name,bytes});
   }
   status.textContent='Processing locally...';worker.postMessage({mode:slug,files:payload},payload.map(f=>f.bytes.buffer));
  }catch{if(id===generation){stop();status.textContent='Unable to read this file. Choose it again or try a smaller file.';}}
 });
 form.addEventListener('reset',()=>{stop();status.textContent='Choose files.';});addEventListener('pagehide',stop);
}
