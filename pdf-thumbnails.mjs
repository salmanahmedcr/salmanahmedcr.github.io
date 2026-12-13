export async function renderPdfThumbnails(file,{limit=16,signal}={},onThumbnail){
 const pdfjs=await import('/vendor/pdf/pdf.mjs');pdfjs.GlobalWorkerOptions.workerSrc='/vendor/pdf/pdf.worker.mjs';
 const task=pdfjs.getDocument({data:new Uint8Array(await file.arrayBuffer()),cMapUrl:'/vendor/pdf/cmaps/',cMapPacked:true,standardFontDataUrl:'/vendor/pdf/standard_fonts/',wasmUrl:'/vendor/pdf/wasm/'});
 const abort=()=>task.destroy();signal?.addEventListener('abort',abort,{once:true});
 try{const doc=await task.promise;
  for(let index=0;index<Math.min(limit,doc.numPages);index++){
   if(signal?.aborted)throw new DOMException('Cancelled','AbortError');
   const page=await doc.getPage(index+1),base=page.getViewport({scale:1}),viewport=page.getViewport({scale:Math.min(180/base.width,180/base.height)}),canvas=document.createElement('canvas');canvas.width=Math.ceil(viewport.width);canvas.height=Math.ceil(viewport.height);
   try{await page.render({canvasContext:canvas.getContext('2d'),viewport}).promise;const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));if(blob&&!signal?.aborted)onThumbnail(index,blob);}
   finally{page.cleanup();canvas.width=canvas.height=0;}
   await new Promise(resolve=>setTimeout(resolve,0));
  }
 }finally{signal?.removeEventListener('abort',abort);await task.destroy();}
}
