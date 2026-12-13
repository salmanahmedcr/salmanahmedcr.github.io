import {archiveEntries,removePdfMetadata} from './local-file-core.mjs';
self.onmessage=async({data})=>{
 try{
  let bytes;
  if(data.mode==='files-to-zip'){
   const entries=archiveEntries(data.files),{zipSync}=await import('./vendor/zip.mjs');
   bytes=zipSync(entries,{level:0});
  }else bytes=await removePdfMetadata(data.files[0].bytes,await import('./vendor/pdf-lib.mjs'));
  self.postMessage({ok:true,bytes},[bytes.buffer]);
 }catch(error){self.postMessage({ok:false,error:error.message});}
};
