import {extractText} from './pdf-text-layout.mjs';
self.onmessage=async({data})=>{try{
 if(data.mode==='compress'){
  const {PDFDocument}=await import('/vendor/pdf-lib.mjs'),doc=await PDFDocument.load(data.bytes,{updateMetadata:false});
  if(doc.getPageCount()>200)throw new Error('Use at most 200 PDF pages.');
  const bytes=await doc.save({useObjectStreams:true,addDefaultPage:false,updateFieldAppearances:false});
  const verified=await PDFDocument.load(bytes);if(verified.getPageCount()!==doc.getPageCount())throw new Error('Output verification failed.');
  self.postMessage({ok:true,bytes:bytes.length<data.bytes.length?bytes:data.bytes,smaller:bytes.length<data.bytes.length});
 }else{
  const pdfjs=await import('/vendor/pdf/pdf.mjs');pdfjs.GlobalWorkerOptions.workerSrc='/vendor/pdf/pdf.worker.mjs';
  const task=pdfjs.getDocument({data:data.bytes,cMapUrl:'/vendor/pdf/cmaps/',cMapPacked:true,standardFontDataUrl:'/vendor/pdf/standard_fonts/',wasmUrl:'/vendor/pdf/wasm/'});
  try{const doc=await task.promise;if(doc.numPages>200)throw new Error('Use at most 200 PDF pages.');const pages=[];for(let n=1;n<=doc.numPages;n++){const page=await doc.getPage(n);pages.push(extractText((await page.getTextContent()).items));page.cleanup();self.postMessage({progress:n/doc.numPages});}const text=pages.join('\n\n');if(!text.trim())throw new Error('No embedded text found. Scanned pages require OCR.');self.postMessage({ok:true,text});}finally{await task.destroy();}
 }
}catch(error){self.postMessage({ok:false,error:/encrypt|password/i.test(error.message)?'Unlock password-protected PDFs first.':error.message});}};
