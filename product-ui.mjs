import {interfaceIcon,decorateInterface,decorateControls} from './vendor/workspace-icons.mjs';
import {setupAppearance} from './appearance-ui.mjs';

async function setupDiscovery(){
 const input=document.querySelector('#discoverySearch');if(!input)return;
 const list=document.querySelector('#discoveryResults'),status=document.querySelector('#discoveryStatus'),filters=[...document.querySelectorAll('[data-search-category]')];
 let index=null,pending=null,category='all',version=0;
 const load=()=>pending||=fetch('/search-index.json').then(response=>{if(!response.ok)throw new Error('Search is unavailable. Browse the tool directory.');return response.json();}).then(data=>index=data.tools).catch(error=>{pending=null;throw error;});
 const terms=value=>value.toLocaleLowerCase('en').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').split(/[^\p{L}\p{N}]+/u).filter(Boolean);
 async function render(){const mine=++version,query=input.value.trim();if(!query&&category==='all'){list.hidden=true;list.replaceChildren();status.textContent='';return;}try{await load();if(mine!==version)return;const words=terms(query),matches=index.filter(tool=>(category==='all'||tool.category===category)&&words.every(word=>terms(tool.name+' '+tool.task+' '+tool.aliases).some(term=>term.includes(word)))).sort((a,b)=>Number(b.name.toLowerCase().includes(query.toLowerCase()))-Number(a.name.toLowerCase().includes(query.toLowerCase())));list.replaceChildren();for(const tool of matches.slice(0,12)){const item=document.createElement('li'),link=document.createElement('a'),name=document.createElement('strong'),description=document.createElement('small');link.href=tool.url;name.textContent=tool.name;description.textContent=tool.task;link.append(name,description);item.append(link);list.append(item);}list.hidden=!matches.length;status.textContent=matches.length?`${matches.length} tools found${matches.length>12?'; showing the first 12':''}.`:'No matches. Try a file format or browse all tools.';}catch(error){status.textContent=error.message;list.hidden=true;}}
 input.addEventListener('focus',()=>load().catch(error=>status.textContent=error.message));input.addEventListener('input',render);
 filters.forEach(button=>button.addEventListener('click',()=>{category=button.dataset.searchCategory;filters.forEach(filter=>filter.setAttribute('aria-pressed',String(filter===button)));render();}));
 input.addEventListener('keydown',event=>{if(event.key==='ArrowDown'){const first=list.querySelector('a');if(first){event.preventDefault();first.focus();}}if(event.key==='Escape'){list.hidden=true;}});
 list.addEventListener('keydown',event=>{const links=[...list.querySelectorAll('a')],position=links.indexOf(document.activeElement);if(['ArrowDown','ArrowUp'].includes(event.key)){event.preventDefault();const next=position+(event.key==='ArrowDown'?1:-1);if(next<0)input.focus();else links[Math.min(next,links.length-1)]?.focus();}if(event.key==='Escape'){list.hidden=true;input.focus();}});
}

function setupWorkspace(){
 const form=document.querySelector('#exactToolForm');if(!form)return;
 const slug=document.querySelector('#exactTool')?.dataset.tool||'';
 let queued=false;
 const thumbnails=new Map();let previewController=null;
 function clearThumbnails(){previewController?.abort();previewController=null;for(const url of thumbnails.values())URL.revokeObjectURL(url);thumbnails.clear();}
 form.querySelector('input[type=file]')?.addEventListener('change',clearThumbnails);form.addEventListener('reset',clearThumbnails);
 function enhance(){
  queued=false;const grid=form.querySelector('.tool-converter-grid'),input=form.querySelector('#utilityInput'),output=form.querySelector('#utilityOutput'),category=document.documentElement.dataset.toolCategory||document.body.dataset.uiCategory;
  if(document.documentElement.dataset.toolCategory && (!form.querySelector('.image-workspace') || form.dataset.dedicatedWorkspace==='image'))for(const control of form.querySelectorAll('[data-runtime-pending]')){control.disabled=false;control.removeAttribute('data-runtime-pending');}
  const favorite=form.querySelector('.favorite-tool-button'),eyebrow=document.querySelector('.exact-tool-hero .hero-copy .eyebrow');if(favorite&&eyebrow)eyebrow.append(favorite);
  if(document.querySelector('.trust-bar'))form.querySelector('.privacy-badge')?.remove();
  if(grid&&input?.tagName==='TEXTAREA'&&output){form.classList.add('editor-workspace');if(category==='developer')form.classList.add('code-workspace');if(!input.placeholder)input.placeholder=category==='developer'?'Paste your input here':'Enter your text here';if(!output.placeholder)output.placeholder='Your result appears here';for(const field of [input,output]){field.spellcheck=category!=='developer';field.setAttribute('aria-label',field===input?'Input':'Output');}}
  if(category==='calculator'){form.classList.add('calculator-layout');}
  for(const status of form.querySelectorAll('.tool-status')){if(!status.hasAttribute('role'))status.setAttribute('role','status');if(!status.hasAttribute('aria-live'))status.setAttribute('aria-live','polite');if(!status.hasAttribute('aria-atomic'))status.setAttribute('aria-atomic','true');}
  for(const upload of form.querySelectorAll('.exact-upload')){const file=upload.querySelector('input[type=file]');if(!file)continue;if(!file.getAttribute('aria-label'))file.setAttribute('aria-label','Choose files');const label=upload.querySelector('span');if(label&&!label.querySelector('.upload-browse')){const browse=document.createElement('span');browse.className='upload-browse';browse.textContent='Browse files';label.append(browse);}if(!upload.dataset.dragFeedback){upload.dataset.dragFeedback='true';upload.addEventListener('dragenter',()=>upload.classList.add('drag-over'));upload.addEventListener('dragleave',()=>upload.classList.remove('drag-over'));upload.addEventListener('drop',()=>upload.classList.remove('drag-over'));}}
  decorateControls(form);
  const pages=form.querySelector('.pdf-page-workspace');
  if(pages&&!pages.querySelector('[data-show-previews]')){const preview=document.createElement('button');preview.type='button';preview.className='button secondary';preview.dataset.showPreviews='true';preview.textContent='Show page previews';const note=document.createElement('p');note.className='muted';note.textContent='Previews show the first 16 pages. Page ordering controls apply to the entire document.';pages.querySelector('ol').before(preview,note);preview.onclick=async()=>{const file=form.querySelector('input[type=file]').files[0];if(!file)return;clearThumbnails();previewController=new AbortController();const controller=previewController;preview.disabled=true;note.textContent='Rendering page previews locally...';try{const {renderPdfThumbnails}=await import('./pdf-thumbnails.mjs');await renderPdfThumbnails(file,{limit:16,signal:controller.signal},(index,blob)=>{thumbnails.set(index,URL.createObjectURL(blob));enhance();});if(!controller.signal.aborted)note.textContent='Previews show the first 16 pages. Verify the downloaded document before use.';}catch(error){if(!controller.signal.aborted)note.textContent='Previews unavailable. Page editing still works; inspect the downloaded PDF.';}finally{preview.disabled=false;}};}
  for(const row of form.querySelectorAll('.pdf-page-list li')){const index=Number(row.dataset.page),url=thumbnails.get(index);let image=row.querySelector('.pdf-page-thumb');if(url&&!image){image=document.createElement('img');image.className='pdf-page-thumb';image.width=180;image.height=180;image.alt=`Preview of page ${index+1}`;row.prepend(image);}if(image&&url&&image.getAttribute('src')!==url)image.src=url;const angle=Number(row.querySelector('button[aria-label^="Rotate"]')?.textContent.match(/\d+/)?.[0]||0);if(image&&image.style.transform!==`rotate(${angle}deg)`)image.style.transform=`rotate(${angle}deg)`;}
 }
 enhance();const observer=new MutationObserver(()=>{if(!queued){queued=true;requestAnimationFrame(enhance);}});observer.observe(form,{childList:true,subtree:true});
 const categoryObserver=new MutationObserver(enhance);categoryObserver.observe(document.documentElement,{attributes:true,attributeFilter:['data-tool-category']});
 form.addEventListener('keydown',event=>{if((event.ctrlKey||event.metaKey)&&event.key==='Enter'&&!form.classList.contains('is-processing')){event.preventDefault();form.requestSubmit();}});
 addEventListener('pagehide',()=>{observer.disconnect();categoryObserver.disconnect();clearThumbnails();});
}
decorateInterface(document);setupAppearance();setupDiscovery();setupWorkspace();
document.documentElement.dataset.productUi='ready';
