export function validateRegions(regions,pages){
 if(!regions.length)throw new Error('Add at least one area to redact.');
 if(regions.length>200)throw new Error('Use 200 redaction areas or fewer.');
 for(const r of regions)if(!Number.isInteger(r.page)||r.page<1||r.page>pages||[r.left,r.top,r.width,r.height].some(v=>!Number.isFinite(v))||r.left<0||r.top<0||r.width<=0||r.height<=0||r.left+r.width>100||r.top+r.height>100)throw new Error('Redaction areas must fit inside their page.');
}
export async function flattenedRedaction(doc,regions,progress=()=>{},check=()=>{}){
 validateRegions(regions,doc.numPages);
 if(doc.numPages>25)throw new Error('Flattened redaction supports 25 pages or fewer.');
 const {PDFDocument}=await import('/vendor/pdf-lib.mjs');
 const output=await PDFDocument.create();
 for(let n=1;n<=doc.numPages;n++){
  check();progress(n,doc.numPages);
  const page=await doc.getPage(n),base=page.getViewport({scale:1}),scale=Math.min(2,2000/base.width,2800/base.height),viewport=page.getViewport({scale});
  const canvas=document.createElement('canvas');canvas.width=Math.ceil(viewport.width);canvas.height=Math.ceil(viewport.height);
  const ctx=canvas.getContext('2d');await page.render({canvasContext:ctx,viewport,background:'#ffffff'}).promise;
  for(const region of regions.filter(r=>r.page===n)){
   const left=Math.floor(region.left/100*canvas.width)-1,top=Math.floor(region.top/100*canvas.height)-1;
   ctx.fillStyle='#000';ctx.fillRect(left,top,Math.ceil(region.width/100*canvas.width)+3,Math.ceil(region.height/100*canvas.height)+3);
  }
  check();const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));if(!blob)throw new Error('Page rendering exceeded device memory.');
  const image=await output.embedPng(await blob.arrayBuffer());
  output.addPage([base.width,base.height]).drawImage(image,{x:0,y:0,width:base.width,height:base.height});
  canvas.width=canvas.height=1;
 }
 check();return new Blob([await output.save()],{type:'application/pdf'});
}
export async function mountRedactor(doc,container,download,setStatus,check){
 if(doc.numPages>25)throw new Error('Use a PDF with 25 pages or fewer.');
 const regions=[];let rendering=false,disposed=false;
 container.innerHTML='<label>Page<select id="redactionPage"></select></label><canvas class="redaction-canvas" aria-label="Page preview"></canvas><div class="redaction-fields"><label>Left (%)<input id="redactLeft" type="number" min="0" max="100" value="10"></label><label>Top (%)<input id="redactTop" type="number" min="0" max="100" value="10"></label><label>Width (%)<input id="redactWidth" type="number" min="0.1" max="100" value="30"></label><label>Height (%)<input id="redactHeight" type="number" min="0.1" max="100" value="10"></label></div><button class="button secondary" type="button" data-add-redaction>Add area</button><ul class="redaction-list"></ul><button class="button primary" type="button" data-export-redaction>Export flattened PDF</button>';
 const select=container.querySelector('select'),canvas=container.querySelector('canvas'),list=container.querySelector('ul');
 for(let n=1;n<=doc.numPages;n++){const o=document.createElement('option');o.value=n;o.textContent=`Page ${n}`;select.append(o);}
 const render=async()=>{if(rendering||disposed)return;rendering=true;try{const page=await doc.getPage(Number(select.value)),base=page.getViewport({scale:1}),viewport=page.getViewport({scale:Math.min(800/base.width,1200/base.height)});canvas.width=Math.ceil(viewport.width);canvas.height=Math.ceil(viewport.height);const ctx=canvas.getContext('2d');await page.render({canvasContext:ctx,viewport,background:'#fff'}).promise;for(const r of regions.filter(r=>r.page===Number(select.value))){ctx.fillStyle='#000';ctx.fillRect(r.left/100*canvas.width,r.top/100*canvas.height,r.width/100*canvas.width,r.height/100*canvas.height);}}catch(error){setStatus(error.message);}finally{rendering=false;}};
 select.addEventListener('change',render);
 let origin;
 canvas.addEventListener('pointerdown',event=>{origin={x:event.offsetX/canvas.clientWidth*100,y:event.offsetY/canvas.clientHeight*100};canvas.setPointerCapture(event.pointerId);});
 canvas.addEventListener('pointerup',event=>{if(!origin)return;const x=Math.max(0,Math.min(100,event.offsetX/canvas.clientWidth*100)),y=Math.max(0,Math.min(100,event.offsetY/canvas.clientHeight*100));for(const [id,value]of [['Left',Math.min(origin.x,x)],['Top',Math.min(origin.y,y)],['Width',Math.abs(x-origin.x)],['Height',Math.abs(y-origin.y)]])container.querySelector('#redact'+id).value=value.toFixed(2);origin=null;});
 const update=()=>{list.replaceChildren();regions.forEach((r,i)=>{const li=document.createElement('li');li.textContent=`Page ${r.page}: ${r.left}%, ${r.top}%, ${r.width}% x ${r.height}% `;const button=document.createElement('button');button.type='button';button.textContent='Remove';button.addEventListener('click',()=>{regions.splice(i,1);update();render();});li.append(button);list.append(li);});};
 container.querySelector('[data-add-redaction]').addEventListener('click',()=>{try{const r={page:Number(select.value)};for(const key of ['left','top','width','height'])r[key]=Number(container.querySelector('#redact'+key[0].toUpperCase()+key.slice(1)).value);validateRegions([r],doc.numPages);if(regions.length>=200)throw new Error('Use 200 areas or fewer.');regions.push(r);update();render();setStatus('Area added. Review each page before exporting.');}catch(error){setStatus(error.message);}});
 container.querySelector('[data-export-redaction]').addEventListener('click',async event=>{event.target.disabled=true;try{const blob=await flattenedRedaction(doc,regions,(n,count)=>setStatus(`Flattening page ${n} of ${count}...`),()=>{check();if(disposed)throw new Error('Document changed. Open it again.');});if(disposed)return;download(blob,'redacted-flattened.pdf');setStatus('Flattened PDF ready. Reopen the download and inspect every redaction. Text, forms and signatures are removed from all pages.');}catch(error){setStatus(error.message);}finally{event.target.disabled=false;}});
 await render();return ()=>{disposed=true;};
}
