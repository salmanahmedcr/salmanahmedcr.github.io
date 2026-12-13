export function mountFreePdf(form,slug){
 const mode=/compress/.test(slug)?'compress':'text',input=form.querySelector('input[type=file]'),download=form.querySelector('#toolDownload'),status=form.querySelector('#toolStatus'),button=form.querySelector('button[type=submit]');
 form.dataset.dedicatedWorkspace='pdf';input.accept='.pdf,application/pdf';input.multiple=false;
 form.querySelectorAll('.tool-converter-grid,.quick-settings,.advanced-settings,.format-recommendation').forEach(el=>el.remove());
 button.textContent=mode==='compress'?'Optimize PDF':'Extract text';
 const note=document.createElement('p');note.className='tool-helper';note.textContent=mode==='compress'?'Local structural optimization, up to 20 MB and 200 pages. This repacks PDF objects; it does not downsample images. Already optimized PDFs may not shrink. Forms, bookmarks and signatures require manual review.':'Extract embedded text locally, up to 20 MB and 200 pages. Scans require OCR; complex columns and missing font mappings may affect reading order.';input.closest('label').after(note);
 const cancel=document.createElement('button');cancel.type='button';cancel.className='button secondary';cancel.textContent='Cancel';cancel.hidden=true;button.after(cancel);
 let worker,url,timer,textController;
 const clear=()=>{if(url)URL.revokeObjectURL(url);url=null;download.removeAttribute('href');download.classList.add('disabled');};
 const finish=()=>{worker?.terminate();worker=null;textController?.abort();textController=null;clearTimeout(timer);button.disabled=false;input.disabled=false;cancel.hidden=true;form.classList.remove('is-processing');};
 input.addEventListener('change',()=>{clear();status.textContent=input.files[0]?`Selected ${input.files[0].name}, ${(input.files[0].size/1024).toFixed(1)} KB.`:'Choose a PDF.';});
 cancel.onclick=()=>{finish();clear();status.textContent='Cancelled. Your source file is preserved.';};
 form.addEventListener('submit',async event=>{event.preventDefault();if(worker)return;clear();const file=input.files[0];if(!file){status.textContent='Choose a PDF first.';return;}if(!/\.pdf$/i.test(file.name)||file.size>20*1024*1024){status.textContent='Choose a PDF no larger than 20 MB.';return;}
  try{button.disabled=true;input.disabled=true;cancel.hidden=false;status.textContent='Processing locally...';if(mode==='compress')worker=new Worker('/pdf-free-worker.mjs',{type:'module'});else textController=new AbortController();
   timer=setTimeout(()=>{finish();status.textContent='Processing timed out. Try a smaller PDF.';},60000);
   if(worker)worker.onerror=()=>{finish();status.textContent='Unable to process this PDF. Check the document and try again.';};
   const handle=({data})=>{if(data.progress){status.textContent=`Extracting text: ${Math.round(data.progress*100)}%`;return;}if(!data.ok){finish();status.textContent=data.error;return;}
    const blob=mode==='compress'?new Blob([data.bytes],{type:'application/pdf'}):new Blob([data.text],{type:'text/plain;charset=utf-8'});url=URL.createObjectURL(blob);download.href=url;download.download=file.name.replace(/\.pdf$/i,mode==='compress'?'-optimized.pdf':'.txt');download.classList.remove('disabled');
    status.textContent=mode==='compress'?(data.smaller?`Original ${(file.size/1024).toFixed(1)} KB; output ${(blob.size/1024).toFixed(1)} KB (${(100*(1-blob.size/file.size)).toFixed(1)}% smaller). Verify the document.`:'No size reduction found. Download keeps the original bytes unchanged.'):'Embedded text extracted. Review reading order before use.';
    finish();window.dispatchEvent(new CustomEvent('formatnest:tool-complete',{detail:{tool:slug,bytes:blob.size}}));};
   const bytes=new Uint8Array(await file.arrayBuffer());if(worker){worker.onmessage=handle;worker.postMessage({mode,bytes},[bytes.buffer]);}else if(textController){const signal=textController.signal;try{const {extractLocalPdf}=await import('/pdf-extract-local.mjs');const text=await extractLocalPdf(bytes,progress=>handle({data:{progress}}),signal);if(!signal.aborted)handle({data:{ok:true,text}});}catch(error){if(!signal.aborted)handle({data:{ok:false,error:error.message}});}}
  }catch(error){finish();status.textContent=error.message;}
 });form.addEventListener('reset',()=>{finish();clear();status.textContent='Choose a PDF.';});addEventListener('pagehide',()=>{finish();clear();});
}
