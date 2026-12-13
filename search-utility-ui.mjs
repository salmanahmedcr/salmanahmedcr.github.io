import {compareCsvByKey,pdfDimensions} from './search-utility-core.mjs';
import {downloadBlob} from './tabular-export.mjs';

const form=document.querySelector('[data-search-utility]');
if(!form.closest('main'))document.querySelector('main')?.append(form.closest('section'));
const status=form.querySelector('output'), result=form.querySelector('textarea[readonly]');
const save=form.querySelector('[data-save]'), run=form.querySelector('button[type="submit"]');
let revision=0;
function clear(){revision++;status.textContent='';result.value='';save.disabled=true;run.disabled=false;}
form.oninput=clear;
form.onreset=clear;
save.onclick=()=>downloadBlob(new Blob([result.value],{type:'text/plain'}),`${form.dataset.searchUtility}-report.txt`);
form.onsubmit=async event=>{
  event.preventDefault();clear();
  const current=revision;
  run.disabled=true;
  status.textContent='Reading locally...';
  let task;
  try {
    if(form.dataset.searchUtility==='csv-diff'){
      const files=[form.elements.before.files[0],form.elements.after.files[0]];
      if(files.some(file=>file.size>4*1024*1024))throw new Error('Choose CSV files under 4 MiB.');
      const [before,after]=await Promise.all(files.map(file=>file.text()));
      const diff=compareCsvByKey(before,after,form.elements.key.value);
      if(current!==revision)return;
      result.value=JSON.stringify(diff,null,2);
      status.textContent=`${diff.added.length} added, ${diff.removed.length} removed, ${diff.changed.length} changed.`;
    }else{
      const file=form.elements.pdf.files[0];
      if(file.size>25*1024*1024)throw new Error('Choose a PDF under 25 MiB.');
      const pdfjs=await import('./vendor/pdf/pdf.mjs');
      pdfjs.GlobalWorkerOptions.workerSrc=new URL('./vendor/pdf/pdf.worker.mjs',import.meta.url).href;
      const data=await file.arrayBuffer();
      if(current!==revision)return;
      task=pdfjs.getDocument({data,isEvalSupported:false,stopAtErrors:true});
      const pdf=await task.promise;
      if(pdf.numPages>500)throw new Error('Choose a PDF with at most 500 pages.');
      const rows=[];
      for(let i=1;i<=pdf.numPages;i++){
        if(current!==revision)return;
        const [w,h]=pdfDimensions(await pdf.getPage(i));
        rows.push(`Page ${i}: ${(w*25.4/72).toFixed(2)} × ${(h*25.4/72).toFixed(2)} mm (${(w/72).toFixed(2)} × ${(h/72).toFixed(2)} in)`);
      }
      if(current!==revision)return;
      result.value=rows.join('\n');
      status.textContent=`Measured ${rows.length} pages.`;
    }
    save.disabled=false;
  }catch(error){if(current===revision)status.textContent=form.dataset.searchUtility==='csv-diff'?error.message:error.name==='PasswordException'?'This checker cannot open password-protected PDFs.':'The PDF could not be read. Choose a valid PDF under 25 MiB with at most 500 pages.';}
  finally{if(current===revision)run.disabled=false;await task?.destroy().catch(()=>{});}
};
