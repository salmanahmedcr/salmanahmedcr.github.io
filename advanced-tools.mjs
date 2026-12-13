import { mountComparison } from './image-comparison.mjs';
import {extractText} from './pdf-text-layout.mjs';
const $=s=>document.querySelector(s),form=$('#advancedToolForm'),kind=form?.dataset.kind,status=$('#advancedStatus'),result=$('#advancedResult');
let activeWorker=null,activeOcr=null,cancelled=false,cleanup=null,downloadUrl=null;
const setStatus=text=>{status.textContent=text;};
function download(blob,name){if(downloadUrl)URL.revokeObjectURL(downloadUrl);downloadUrl=URL.createObjectURL(blob);Object.assign($('#advancedDownload'),{href:downloadUrl,download:name,hidden:false});import('./workflow-actions.mjs').then(({mountNextSteps})=>mountNextSteps(form,blob,name,kind));}
function check(){if(cancelled)throw new DOMException('Cancelled','AbortError');}
async function encode(file,width,format,quality){return new Promise((resolve,reject)=>{
  const worker=new Worker('/image-worker.js');activeWorker=worker;const id=crypto.randomUUID();
  worker.onmessage=({data})=>{if(data.id!==id||data.progress!==undefined)return;worker.terminate();activeWorker=null;data.ok?resolve(data):reject(new Error(data.error));};
  worker.onerror=()=>{worker.terminate();activeWorker=null;reject(new Error('Image processing failed.'));};
  worker.abort=()=>{worker.terminate();activeWorker=null;reject(new DOMException('Cancelled','AbortError'));};
  worker.postMessage({id,file,type:'convert',mime:`image/${format==='jpg'?'jpeg':format}`,quality:quality/100,maxWidth:width});
});}
async function pdf(file){
  if(file.size>25*1024*1024)throw new Error('Use a PDF smaller than 25 MB.');
  const lib=await import('/vendor/pdf/pdf.mjs');lib.GlobalWorkerOptions.workerSrc='/vendor/pdf/pdf.worker.mjs';
  const task=lib.getDocument({data:new Uint8Array(await file.arrayBuffer()),cMapUrl:'/vendor/pdf/cmaps/',cMapPacked:true,standardFontDataUrl:'/vendor/pdf/standard_fonts/',wasmUrl:'/vendor/pdf/wasm/',isEvalSupported:false});
  task.onPassword=()=>task.destroy();let doc;try{doc=await task.promise;}catch{throw new Error('Cannot open PDF. Check that it is valid and not password protected.');}
  if(doc.numPages>100){await doc.destroy();throw new Error('Use a PDF with 100 pages or fewer.');}return doc;
}
async function text(doc,n,preserveColumns=false){return extractText((await (await doc.getPage(n)).getTextContent()).items,preserveColumns);}
async function image(doc,n){const page=await doc.getPage(n),v=page.getViewport({scale:1}),viewport=page.getViewport({scale:800/v.width}),canvas=document.createElement('canvas');canvas.width=Math.ceil(viewport.width);canvas.height=Math.ceil(viewport.height);await page.render({canvasContext:canvas.getContext('2d'),viewport}).promise;return new Promise(resolve=>canvas.toBlob(resolve,'image/png'));}
function pre(value,parent=result){const el=document.createElement('pre');el.textContent=value;parent.append(el);}
form?.addEventListener('submit',async event=>{
  event.preventDefault();cancelled=false;cleanup?.();cleanup=null;result.replaceChildren();$('#advancedDownload').hidden=true;$('#advancedCancel').hidden=false;form.querySelector('button[type=submit]').disabled=true;
  await Promise.all((form.pdfDocuments||[]).map(d=>d.destroy()));form.pdfDocuments=[];
  const docs=[];
  try{
    const files=[...$('#advancedFiles').files];if(!files.length)throw new Error('Choose your file first.');setStatus('Processing locally...');
    if(kind==='image-compare'){if(files.length!==2)throw new Error('Choose exactly two images.');for(const file of files){if(file.size>50*1024*1024)throw new Error('Choose images under 50 MB.');const bitmap=await createImageBitmap(file);bitmap.close();}cleanup=mountComparison(result,files[0],files[1]);setStatus('Drag the divider to compare images.');}
    if(kind==='responsive-image-generator'){
      const widths=[...new Set($('#packageWidths').value.split(',').map(Number))].sort((a,b)=>a-b);
      if(widths.length>8||widths.some(w=>!Number.isInteger(w)||w<160||w>3840))throw new Error('Enter up to eight widths from 160 to 3840 pixels.');
      const format=$('#packageFormat').value,entries={},srcset=[],bitmap=await createImageBitmap(files[0]);const originalWidth=bitmap.width;bitmap.close();const actual=[...new Set(widths.map(w=>Math.min(w,originalWidth)))];
      for(let i=0;i<actual.length;i++){check();setStatus(`Creating image ${i+1} of ${actual.length}...`);const e=await encode(files[0],actual[i],format,Number($('#packageQuality').value));check();const name=`image-${e.width}.${format}`;entries[name]=new Uint8Array(await e.blob.arrayBuffer());srcset.push(`${name} ${e.width}w`);}
      const snippet=`<img src="${Object.keys(entries).at(-1)}" srcset="${srcset.join(', ')}" sizes="(max-width: 800px) 100vw, 800px" alt="Describe your image">`;entries['README.txt']=new TextEncoder().encode(snippet+'\nAdjust sizes and alt text for your page.');
      const {zipSync}=await import('/vendor/zip.mjs');check();download(new Blob([zipSync(entries,{level:0})],{type:'application/zip'}),'responsive-images.zip');pre(snippet);setStatus(`${actual.length} image sizes and HTML snippet ready. No upscaling.`);
    }
    if(kind==='pdf-to-markdown'){
      const doc=await pdf(files[0]);docs.push(doc);const pages=[];
      const preserve=$('#pdfLayout')?.value==='columns';
      for(let n=1;n<=doc.numPages;n++){check();setStatus(`Extracting page ${n} of ${doc.numPages}...`);const content=await text(doc,n,preserve);const fence='~'.repeat(Math.max(4,...(content.match(/~+/g)||[]).map(v=>v.length+1)));pages.push(`## Page ${n}\n\n${content?(preserve?fence+'text\n'+content+'\n'+fence:content):'[No selectable text. This page may need OCR.]'}`);}
      const markdown=pages.join('\n\n');download(new Blob([markdown],{type:'text/markdown;charset=utf-8'}),'document.md');pre(markdown);setStatus('Text extracted. Review reading order, tables and scanned pages before use.');
    }
    if(kind==='pdf-table-extractor'){
      const doc=await pdf(files[0]);docs.push(doc);const {mountTables}=await import('./pdf-tables.mjs');
      cleanup=await mountTables(doc,result,setStatus);form.pdfDocuments=[...docs];docs.length=0;
    }
    if(kind==='pdf-ocr'){
      const doc=await pdf(files[0]);docs.push(doc);const {ocrDocument}=await import('/pdf-ocr-local.mjs');
      const output=await ocrDocument(doc,$('#localOcrLanguage').value,(step,percent)=>setStatus(`${step}: ${percent}%`),check,controller=>{activeOcr=controller;});
      download(output.blob,'searchable-ocr.pdf');pre(output.markdown);setStatus('Searchable PDF ready. Review all recognized text; accuracy is not guaranteed.');
    }
    if(kind==='pdf-redact'){
      const doc=await pdf(files[0]);docs.push(doc);const {mountRedactor}=await import('/pdf-redaction.mjs');
      cleanup=await mountRedactor(doc,result,download,setStatus,check);form.pdfDocuments=[...docs];docs.length=0;
      setStatus('Select a page, draw or enter an area, then add it. Export creates an image-only PDF; inspect the download.');
    }
    if(kind==='pdf-compare'){
      if(files.length!==2)throw new Error('Choose exactly two PDFs.');for(const file of files){check();docs.push(await pdf(file));}
      const count=Math.max(...docs.map(d=>d.numPages)),texts=[[],[]],changed=[];
      for(let n=1;n<=count;n++){check();setStatus(`Comparing page ${n} of ${count}...`);for(let i=0;i<2;i++)texts[i].push(n<=docs[i].numPages?await text(docs[i],n):'[Page missing]');if(texts[0][n-1]!==texts[1][n-1])changed.push(n);}
      const report=`Page counts: ${docs[0].numPages} and ${docs[1].numPages}.\nPages with extracted-text differences: ${changed.join(', ')||'None'}.\nText equality does not prove visual or metadata equality.`;pre(report);
      const label=document.createElement('label');label.textContent='Page to inspect';const select=document.createElement('select');for(let n=1;n<=count;n++){const o=document.createElement('option');o.value=n;o.textContent=`Page ${n}`;select.append(o);}label.append(select);result.append(label);
      const visual=document.createElement('div'),extracted=document.createElement('div');extracted.className='scenario-comparison';result.append(visual,extracted);const comparisonDocs=[...docs];
      const render=async()=>{select.disabled=true;try{cleanup?.();visual.replaceChildren();extracted.replaceChildren();const n=Number(select.value);if(n<=comparisonDocs[0].numPages&&n<=comparisonDocs[1].numPages)cleanup=mountComparison(visual,...await Promise.all(comparisonDocs.map(d=>image(d,n))));for(let i=0;i<2;i++)pre(`Document ${i+1}\n${texts[i][n-1]}`,extracted);}catch(error){setStatus(error.message);}finally{select.disabled=false;}};
      select.addEventListener('change',render);await render();download(new Blob([report],{type:'text/plain'}),'pdf-comparison.txt');setStatus('Comparison ready. Inspect text and appearance; this is not a legal validation.');
      form.pdfDocuments=[...docs];docs.length=0;
    }
    window.dispatchEvent(new CustomEvent('formatnest:tool-complete',{detail:{tool:kind,files:files.length}}));
  }catch(error){setStatus(error.name==='AbortError'?'Processing cancelled. Your files are preserved.':error.message);window.dispatchEvent(new CustomEvent('formatnest:tool-failed',{detail:{tool:kind,message:error.message}}));}
  finally{for(const doc of docs)await doc.destroy();$('#advancedCancel').hidden=true;form.querySelector('button[type=submit]').disabled=false;}
});
$('#advancedCancel')?.addEventListener('click',()=>{cancelled=true;activeWorker?.abort?.();activeOcr?.cancel();});
$('#advancedFiles')?.addEventListener('change',()=>{cleanup?.();cleanup=null;result.replaceChildren();$('#advancedDownload').hidden=true;setStatus('Files selected. Ready to process.');});
const upload=$('#advancedFiles')?.closest('label');
upload?.addEventListener('dragover',event=>event.preventDefault());
upload?.addEventListener('drop',event=>{event.preventDefault();if(form.querySelector('button[type=submit]').disabled)return;const dt=new DataTransfer();for(const file of event.dataTransfer.files)dt.items.add(file);$('#advancedFiles').files=dt.files;$('#advancedFiles').dispatchEvent(new Event('change'));});
$('#advancedFiles')?.addEventListener('change',()=>{setStatus([...$('#advancedFiles').files].map(f=>`${f.name} (${(f.size/1024).toFixed(1)} KB)`).join('; ')||'Choose your files.');});
const key=new URLSearchParams(location.hash.slice(1)).get('workflow');
if(key)import('./workflow-store.mjs').then(async({consumeFile})=>{const file=await consumeFile(key);if(!file)throw new Error('Saved workflow expired. Select a file.');const dt=new DataTransfer();dt.items.add(file);$('#advancedFiles').files=dt.files;setStatus('File received from previous tool.');history.replaceState(null,'',location.pathname);}).catch(error=>setStatus(error.message));
addEventListener('pagehide',()=>{cleanup?.();if(downloadUrl)URL.revokeObjectURL(downloadUrl);form?.pdfDocuments?.forEach(doc=>doc.destroy());});
