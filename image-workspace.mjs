import {processImage,optimizeImage} from './image-optimizer.mjs';
import {mountComparison} from './image-comparison.mjs';
const mime=format=>`image/${format==='jpg'?'jpeg':format}`;
const size=n=>`${(n/1024).toFixed(1)} KB`;
export function mountImageWorkspace(form,{formats=['webp','jpg','png','avif'],defaultFormat='webp',resize=false,targetMode=false}={}){
 form.dataset.dedicatedWorkspace='image';
 const preserveOriginal=['png-compress','image-compress'].includes(form.dataset.uiTool);
 const input=form.querySelector('input[type=file]');input.multiple=true;input.accept='image/*';input.id ||= 'toolFile';
 const upload=input.closest('label');upload.classList.add('queue-upload');
 form.querySelectorAll(':scope > .tool-converter-grid,:scope > .tool-actions,:scope > .file-insights,:scope > .tool-status,:scope > .format-recommendation,:scope > .advanced-settings,:scope > .quick-settings').forEach(el=>el.remove());
 const workspace=form.querySelector('.image-workspace')||document.createElement('div');workspace.className='image-workspace';
 workspace.innerHTML='<div class="workspace-settings"><label>Format<select id="queueFormat"></select></label><label>Preset<select id="queuePreset"><option value="auto">Automatic comparison</option><option value="balanced">Balanced</option><option value="quality">Best quality</option><option value="lossless">Lossless WebP</option></select></label><label>Target size<select id="queueTarget"><option value="">No target</option><option value="102400">100 KB</option><option value="512000">500 KB</option><option value="1048576">1 MB</option></select></label></div><details class="workspace-advanced"><summary>Advanced settings</summary><div class="workspace-settings"><label>Maximum width (px)<input id="queueWidth" type="number" min="1" max="16000" placeholder="Original"></label><label>Comparison tolerance<input id="queueTolerance" type="number" min="0" max="30" value="6"></label></div></details><div class="tool-actions"><button class="button primary" type="submit">Convert selected</button><button class="button secondary" type="button" data-queue-cancel hidden>Cancel</button><button class="button secondary" type="button" data-queue-retry>Retry failed</button><button class="button secondary" type="button" data-queue-zip>Download selected ZIP</button><button class="button secondary" type="button" data-queue-clear>Start over</button></div><progress max="1" value="0" aria-label="Selected file progress"></progress><p id="toolStatus" class="tool-status" role="status">Choose images. Processing stays on your device.</p><ul class="file-queue"></ul><div class="queue-comparison"></div>';
 upload.after(workspace);const $=s=>workspace.querySelector(s),format=$('#queueFormat'),status=$('#toolStatus'),list=$('.file-queue'),preview=$('.queue-comparison');
 $('#queueTarget').append(new Option('50 KB','51200'),new Option('200 KB','204800'),new Option('Custom target','custom'));
 $('#queuePreset').append(new Option('Custom quality','custom'));
 $('.workspace-advanced').insertAdjacentHTML('beforeend','<div class="workspace-settings"><label>Quality (%)<input id="queueQuality" type="range" min="35" max="100" value="85"></label><label>Custom target<input id="queueCustomTarget" type="number" min="1" max="51200" placeholder="100"></label><label>Target unit<select id="queueTargetUnit"><option value="1024">KB</option><option value="1048576">MB</option></select></label></div><label class="checkbox-field"><input id="queueAllowResize" type="checkbox">Allow smaller dimensions to reach the target</label><p class="muted">Aspect ratio stays locked. Automatic comparison uses approximate pixel error, not a guarantee of visual quality. Inspect the preview. Smaller dimensions are used only when enabled for a non-automatic target conversion.</p>');
 if(targetMode){$('#queueTarget').value='102400';$('#queuePreset').value='balanced';}
 for(const value of [...new Set(formats)]){const option=document.createElement('option');option.value=value;option.textContent=value.toUpperCase();format.append(option);}format.value=formats.includes(defaultFormat)?defaultFormat:formats[0];
 let entries=[],controller=null,busy=false,comparisonCleanup;
 const urls=new Set();const url=blob=>{const u=URL.createObjectURL(blob);urls.add(u);return u;};
 const release=entry=>{for(const u of [entry.thumbnail,entry.href])if(u){URL.revokeObjectURL(u);urls.delete(u);}};
 function draw(){
  workspace.querySelectorAll('.workspace-settings input,.workspace-settings select,#queueAllowResize').forEach(control=>{control.disabled=busy;});
  list.replaceChildren();
  for(const entry of entries){
   const row=document.createElement('li');row.className='file-queue-row';row.dataset.state=entry.state;
   const selected=document.createElement('input');selected.type='checkbox';selected.checked=entry.selected;selected.disabled=busy;selected.setAttribute('aria-label',`Select ${entry.file.name}`);selected.onchange=()=>{entry.selected=selected.checked;};
   const thumb=document.createElement('img');thumb.src=entry.thumbnail;thumb.alt='';thumb.width=48;thumb.height=48;thumb.loading='lazy';thumb.decoding='async';
   if(!entry.width)thumb.onload=()=>{if(!entry.width&&thumb.naturalWidth){entry.width=thumb.naturalWidth;entry.height=thumb.naturalHeight;draw();}};
   const info=document.createElement('div');info.className='queue-file-info';const name=document.createElement('strong');name.textContent=entry.file.name;const detail=document.createElement('span');const reduction=entry.output?100*(1-entry.output.blob.size/entry.file.size):null;detail.textContent=`Original: ${size(entry.file.size)}${entry.width?' · '+entry.width+' x '+entry.height:''}${entry.output?' | Output: '+size(entry.output.blob.size)+' · '+entry.output.width+' x '+entry.output.height+' | '+(reduction>=0?'Reduction: '+reduction.toFixed(1)+'%':'Increase: '+(-reduction).toFixed(1)+'%'):''} · ${entry.state}${entry.error?' · '+entry.error:''}`;info.append(name,detail);
   const output=document.createElement('select');for(const f of formats){const o=document.createElement('option');o.value=f;o.textContent=f.toUpperCase();output.append(o);}output.value=entry.format;output.disabled=busy;output.setAttribute('aria-label',`Output format for ${entry.file.name}`);output.onchange=()=>{entry.format=output.value;entry.state='ready';entry.output=null;if(entry.href){URL.revokeObjectURL(entry.href);urls.delete(entry.href);entry.href=null;}draw();};
   const actions=document.createElement('div');actions.className='queue-row-actions';
   if(entry.output){const a=document.createElement('a');a.className='button secondary';a.href=entry.href;a.download=entry.name;a.textContent='Download';const compare=document.createElement('button');compare.type='button';compare.className='button secondary';compare.textContent='Compare';compare.onclick=()=>{comparisonCleanup?.();preview.replaceChildren();comparisonCleanup=mountComparison(preview,entry.file,entry.output.blob);};actions.append(a,compare);const next=document.createElement('button');next.type='button';next.className='button secondary';next.textContent='Continue workflow';next.onclick=async()=>{try{const {storeFile}=await import('./workflow-store.mjs');const key=await storeFile(entry.output.blob,entry.name);location.href=`/tools/image-resize.html#workflow=${key}`;}catch(error){status.textContent=error.message;}};actions.append(next);}
   const remove=document.createElement('button');remove.type='button';remove.className='button secondary';remove.textContent='Remove';remove.disabled=busy;remove.onclick=()=>{release(entry);entries=entries.filter(e=>e!==entry);draw();};actions.append(remove);
   row.append(selected,thumb,info,output,actions);list.append(row);
  }
  $('[data-queue-zip]').disabled=busy||!entries.some(e=>e.output);$('[data-queue-retry]').disabled=busy||!entries.some(e=>e.state==='failed'||e.state==='cancelled');$('[data-queue-clear]').disabled=busy;
  import('/vendor/workspace-icons.mjs').then(({decorateControls})=>decorateControls(workspace));
 }
 function add(files){
  if(busy)return;for(const file of files){if(entries.length>=30){status.textContent='Use batches of up to 30 images.';break;}if(entries.reduce((n,e)=>n+e.file.size,0)+file.size>150*1024*1024){status.textContent='Keep the batch under 150 MB to protect device memory.';break;}if(file.size>50*1024*1024||!file.type.startsWith('image/')){status.textContent='Choose supported images under 50 MB.';continue;}entries.push({file,thumbnail:url(file),selected:true,format:format.value,state:'ready',output:null});}draw();
 }
 input.addEventListener('change',()=>add([...input.files]));upload.addEventListener('dragover',e=>e.preventDefault());upload.addEventListener('drop',e=>{e.preventDefault();add([...e.dataTransfer.files]);});
 format.addEventListener('change',()=>{for(const e of entries){e.format=format.value;e.output=null;e.state='ready';if(e.href){URL.revokeObjectURL(e.href);urls.delete(e.href);e.href=null;}}draw();});
 async function run(retry=false){
  if(busy)return;const selected=entries.filter(e=>e.selected&&(!retry||['failed','cancelled'].includes(e.state)));if(!selected.length){status.textContent='Select at least one image.';return;}
  const width=$('#queueWidth').value.trim()?Number($('#queueWidth').value):null,target=$('#queueTarget').value==='custom'?Number($('#queueCustomTarget').value)*Number($('#queueTargetUnit').value):$('#queueTarget').value?Number($('#queueTarget').value):null,preset=$('#queuePreset').value,tolerance=Number($('#queueTolerance').value),quality=Number($('#queueQuality').value)/100,allowResize=$('#queueAllowResize').checked;
  if(target!==null&&(!Number.isFinite(target)||target<1024||target>50*1024*1024)){status.textContent='Target must be from 1 KB to 50 MB.';return;}
  if(preset==='auto'&&allowResize){status.textContent='Choose Balanced, Best quality or Custom quality to allow dimension reduction.';return;}
  if(width!==null&&(!Number.isInteger(width)||width<1||width>16000)){status.textContent='Width must be an integer from 1 to 16000.';return;}
  if(preset==='lossless'&&(width||target||selected.some(e=>e.format!=='webp'))){status.textContent='Lossless requires WebP, original dimensions and no size target.';return;}
  busy=true;input.disabled=true;controller=new AbortController();$('[data-queue-cancel]').hidden=false;form.querySelector('button[type=submit]').disabled=true;let succeeded=0;
  for(let index=0;index<selected.length;index++){
  const entry=selected[index];if(entry.href){URL.revokeObjectURL(entry.href);urls.delete(entry.href);entry.href=null;}entry.output=null;if(controller.signal.aborted){entry.state='cancelled';continue;}entry.state='processing';entry.error='';draw();status.textContent=`Processing ${index+1} of ${selected.length}...`;
   try{
    const progress=value=>{$('progress').value=(index+value)/selected.length;};
    const output=preset==='auto'?await optimizeImage(entry.file,{format:entry.format,maxWidth:width,targetBytes:target,maxRms:tolerance,preserveOriginal},progress,controller.signal):await processImage({file:entry.file,type:target?'target':'convert',mime:mime(entry.format),quality:preset==='quality'? .96 :preset==='custom'?quality: .85,maxWidth:width,targetBytes:target,allowResize,lossless:preset==='lossless',preserveOriginal},progress,controller.signal);
    if(controller.signal.aborted)throw new DOMException('Cancelled','AbortError');
    if(entry.href){URL.revokeObjectURL(entry.href);urls.delete(entry.href);}entry.output=output;entry.name=`${entry.file.name.replace(/\.[^.]*$/,'')||'image'}-${index+1}.${entry.format}`;entry.href=url(output.blob);entry.state=output.targetMet===false?'target not met':'done';if(output.targetMet===false)entry.error='No tested candidate met this target; dimensions and quality were preserved.';else if(output.blob.size>=entry.file.size)entry.error='Not smaller than the original.';succeeded++;
   }catch(error){entry.state=error.name==='AbortError'?'cancelled':'failed';entry.error=error.name==='AbortError'?'File preserved. Retry when ready.':error.message;window.dispatchEvent(new CustomEvent('formatnest:tool-failed',{detail:{tool:location.pathname,message:error.message}}));}
   $('progress').value=(index+1)/selected.length;draw();
  }
  busy=false;input.disabled=false;$('[data-queue-cancel]').hidden=true;form.querySelector('button[type=submit]').disabled=false;draw();status.textContent=`${succeeded} of ${selected.length} results ready. Failed or cancelled files are preserved.`;form.classList.remove('is-processing');
  if(succeeded)window.dispatchEvent(new CustomEvent('formatnest:tool-complete',{detail:{tool:location.pathname,files:succeeded,bytes:selected.reduce((n,e)=>n+(e.output?.blob.size||0),0)}}));
 }
 form.addEventListener('submit',e=>{e.preventDefault();run();});$('[data-queue-retry]').onclick=()=>run(true);$('[data-queue-cancel]').onclick=()=>controller?.abort();
 $('[data-queue-zip]').onclick=async()=>{const selected=entries.filter(e=>e.selected&&e.output);if(!selected.length){status.textContent='Select converted files first.';return;}try{const {zipSync}=await import('/vendor/zip.mjs');const files={};for(const [i,e]of selected.entries())files[`${i+1}-${e.name}`]=new Uint8Array(await e.output.blob.arrayBuffer());const a=document.createElement('a');a.href=url(new Blob([zipSync(files,{level:0})],{type:'application/zip'}));a.download='formatnest-selected-images.zip';a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);urls.delete(a.href);},1000);}catch(error){status.textContent='ZIP export failed. Download files individually.';}};
 $('[data-queue-clear]').onclick=()=>{entries.forEach(release);entries=[];input.value='';comparisonCleanup?.();preview.replaceChildren();$('progress').value=0;status.textContent='Ready for new images.';draw();};
 form.addEventListener('reset',()=>{if(busy)controller?.abort();setTimeout(()=>{if(!busy)$('[data-queue-clear]').click();},0);});
 addEventListener('pagehide',()=>{controller?.abort();comparisonCleanup?.();urls.forEach(u=>URL.revokeObjectURL(u));});draw();if(input.files.length)add([...input.files]);
 if(resize)$('#queueWidth').focus();
 return {addFiles:add};
}
