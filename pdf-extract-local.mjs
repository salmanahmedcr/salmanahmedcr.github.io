import {extractText} from './pdf-text-layout.mjs';
export async function extractLocalPdf(bytes,onProgress,signal){
 const pdfjs=await import('/vendor/pdf/pdf.mjs');pdfjs.GlobalWorkerOptions.workerSrc='/vendor/pdf/pdf.worker.mjs';
 if(signal.aborted)throw new DOMException('Cancelled','AbortError');
 const task=pdfjs.getDocument({data:bytes,cMapUrl:'/vendor/pdf/cmaps/',cMapPacked:true,standardFontDataUrl:'/vendor/pdf/standard_fonts/',wasmUrl:'/vendor/pdf/wasm/'});
 const abort=()=>task.destroy();signal.addEventListener('abort',abort,{once:true});
 try{const doc=await task.promise;if(doc.numPages>200)throw new Error('Use at most 200 PDF pages.');const pages=[];for(let n=1;n<=doc.numPages;n++){if(signal.aborted)throw new DOMException('Cancelled','AbortError');const page=await doc.getPage(n);pages.push(extractText((await page.getTextContent()).items));page.cleanup();onProgress(n/doc.numPages);}const text=pages.join('\n\n');if(!text.trim())throw new Error('No embedded text found. Scanned pages require OCR.');return text;}finally{signal.removeEventListener('abort',abort);await task.destroy();}
}
