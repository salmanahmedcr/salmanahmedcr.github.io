const prefix='formatnest-offline-';
async function ready(){if(!('serviceWorker'in navigator)||!isSecureContext)throw new Error('Offline tools require HTTPS and service-worker support.');await navigator.serviceWorker.register('/sw.js');await navigator.serviceWorker.ready;}
export async function installPack(name,progress=()=>{}){
 await ready();const response=await fetch('/offline-packs.json');if(!response.ok)throw new Error('Offline pack list unavailable.');const packs=await response.json(),paths=packs[name];if(!Array.isArray(paths))throw new Error('Unknown offline pack.');
 const cacheName=prefix+name,temporary=prefix+name+'-pending';await caches.delete(temporary);const cache=await caches.open(temporary);
 try{for(const [i,path]of paths.entries()){const result=await fetch(path,{cache:'reload'});if(!result.ok)throw new Error('Download failed. Keep your connection active and try again.');await cache.put(path,result);progress((i+1)/paths.length);}await caches.delete(cacheName);const destination=await caches.open(cacheName);for(const request of await cache.keys())await destination.put(request,await cache.match(request));localStorage.setItem(`formatnest_offline_${name}`,new Date().toISOString());}finally{await caches.delete(temporary);}
}
export async function clearLocalData(){
 for(const key of Object.keys(localStorage))if(key.startsWith('formatnest_')||key==='convertdesk_user')localStorage.removeItem(key);
 for(const key of await caches.keys())if(key.startsWith('formatnest-'))await caches.delete(key);
 const {clearWorkflowFiles}=await import('./workflow-store.mjs');await clearWorkflowFiles();
}
export function mountOfflineManager(container){
 container.innerHTML='<p role="status" data-offline-status></p><div class="tool-actions"><button class="button secondary" type="button" data-pack="calculators">Download calculator pack</button><button class="button secondary" type="button" data-pack="images">Download image pack</button><button class="button secondary" type="button" data-clear-local>Delete local data</button></div><progress max="1" value="0" aria-label="Offline pack download progress" hidden></progress><p class="muted">Packs contain software, not your files. Offline availability depends on browser storage; the browser may evict cached packs. Server conversions and live rates still require internet.</p>';
 const status=container.querySelector('[data-offline-status]'),update=()=>{status.textContent=(navigator.onLine?'Online':'Offline')+' · '+['calculators','images'].filter(name=>localStorage.getItem(`formatnest_offline_${name}`)).map(name=>name+' pack saved').join(', ');};
 addEventListener('online',update);addEventListener('offline',update);update();
 container.querySelectorAll('[data-pack]').forEach(button=>button.onclick=async()=>{container.querySelectorAll('button').forEach(b=>b.disabled=true);const bar=container.querySelector('progress');bar.hidden=false;try{await installPack(button.dataset.pack,value=>{bar.value=value;status.textContent=`Downloading: ${Math.round(value*100)}%`;});update();}catch(error){status.textContent=error.message;}finally{bar.hidden=true;container.querySelectorAll('button').forEach(b=>b.disabled=false);}});
 container.querySelector('[data-clear-local]').onclick=async()=>{if(!confirm('Delete Wattcrunch local presets, download history, workflow files and offline packs on this device? This cannot be undone.'))return;try{await clearLocalData();status.textContent='Wattcrunch local data deleted.';}catch{status.textContent='Some browser storage could not be cleared. Check your browser site-data settings.';}};
}
const target=document.querySelector('[data-offline-manager]');if(target)mountOfflineManager(target);
