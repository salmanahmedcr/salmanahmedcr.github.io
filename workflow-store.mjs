const database='formatnest-workflows';
export async function clearWorkflowFiles(){const db=await open();await new Promise((resolve,reject)=>{const tx=db.transaction('files','readwrite');tx.objectStore('files').clear();tx.oncomplete=resolve;tx.onerror=reject;});db.close();}
function open(){return new Promise((resolve,reject)=>{const r=indexedDB.open(database,1);r.onupgradeneeded=()=>r.result.createObjectStore('files');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(new Error('Local storage is unavailable. Download the file to continue.'));});}
export async function storeFile(blob,name){
  if(blob.size>50*1024*1024)throw new Error('Files above 50 MB must be downloaded before continuing.');
  const db=await open(),key=crypto.randomUUID();
  return new Promise((resolve,reject)=>{
    const tx=db.transaction('files','readwrite'),store=tx.objectStore('files');
    const cursor=store.openCursor();cursor.onsuccess=()=>{const c=cursor.result;if(c){if(c.value.expires<Date.now())c.delete();c.continue();}};
    store.put({blob,name,expires:Date.now()+15*60*1000},key);
    tx.oncomplete=()=>{db.close();resolve(key);};tx.onerror=()=>{db.close();reject(new Error('Unable to save locally. Download the file to continue.'));};
  });
}
export async function consumeFile(key){
  const db=await open();return new Promise((resolve,reject)=>{const tx=db.transaction('files','readwrite'),store=tx.objectStore('files'),r=store.get(key);let value;
    r.onsuccess=()=>{value=r.result;store.delete(key);};tx.oncomplete=()=>{db.close();resolve(value&&value.expires>Date.now()?new File([value.blob],value.name,{type:value.blob.type}):null);};tx.onerror=()=>{db.close();reject(new Error('Unable to load saved file.'));};
  });
}
