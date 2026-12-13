export async function ocrDocument(doc,language,progress,check,register){
 if(doc.numPages>10)throw new Error('Local OCR supports PDFs with 10 pages or fewer. Split larger documents first.');
 if(!['eng','spa','fra','deu','urd'].includes(language))throw new Error('Choose a supported document language.');
 let worker,rejectPending,stopped=false;
 const controller={cancel(){stopped=true;worker?.terminate();rejectPending?.(new DOMException('Processing cancelled.','AbortError'));}};register(controller);
 try{
  const {default:{createWorker}}=await import('/vendor/ocr/tesseract.esm.min.js');check();
  const initializing=createWorker(language,1,{workerPath:'/vendor/ocr/worker.min.js',workerBlobURL:false,corePath:'/vendor/ocr',langPath:'/vendor/ocr/languages',gzip:false,cacheMethod:'none',errorHandler:()=>rejectPending?.(new Error('OCR engine could not initialize. Check your connection and reload the tool.')),logger:event=>progress(event.status,Math.round(event.progress*100))}).then(async value=>{if(stopped){await value.terminate();throw new DOMException('Processing cancelled.','AbortError');}return value;});
  worker=await Promise.race([initializing,new Promise((_,reject)=>{rejectPending=reject;})]);rejectPending=null;
  check();if(stopped)throw new DOMException('Processing cancelled.','AbortError');
  const {PDFDocument}=await import('/vendor/pdf-lib.mjs'),output=await PDFDocument.create(),texts=[];
  for(let n=1;n<=doc.numPages;n++){
   check();progress(`Recognizing page ${n} of ${doc.numPages}`,0);
   const page=await doc.getPage(n),base=page.getViewport({scale:1}),viewport=page.getViewport({scale:Math.min(2,2000/base.width,2800/base.height)}),canvas=document.createElement('canvas');canvas.width=Math.ceil(viewport.width);canvas.height=Math.ceil(viewport.height);
   await page.render({canvasContext:canvas.getContext('2d'),viewport,background:'#fff'}).promise;check();
   const response=await Promise.race([worker.recognize(canvas,{pdfTitle:'OCR result'},{text:true,pdf:true}),new Promise((_,reject)=>{rejectPending=reject;})]);rejectPending=null;check();
   if(!response.data.pdf)throw new Error('OCR could not generate a searchable page.');
   const recognized=await PDFDocument.load(new Uint8Array(response.data.pdf));for(const p of await output.copyPages(recognized,recognized.getPageIndices()))output.addPage(p);
   texts.push(`## Page ${n}\n\n${response.data.text.trim()||'[No text recognized. Review the scan.]'}`);canvas.width=canvas.height=1;
  }
  check();return {blob:new Blob([await output.save()],{type:'application/pdf'}),markdown:texts.join('\n\n')};
 }finally{if(worker&&!stopped)await worker.terminate();register(null);}
}
