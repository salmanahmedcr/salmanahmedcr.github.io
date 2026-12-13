export async function processImage(task,onProgress=()=>{},signal){
 if(signal?.aborted)throw new DOMException('Cancelled','AbortError');
 return new Promise((resolve,reject)=>{
  const worker=new Worker('/image-worker.js'),id=crypto.randomUUID();
  const finish=(error,value)=>{worker.terminate();signal?.removeEventListener('abort',abort);error?reject(error):resolve(value);};
  const abort=()=>finish(new DOMException('Cancelled','AbortError'));
  signal?.addEventListener('abort',abort,{once:true});
  worker.onmessage=({data})=>{if(data.id!==id)return;if(data.progress!==undefined){onProgress(data.progress);return;}finish(data.ok?null:new Error(data.error),data);};
  worker.onerror=()=>finish(new Error('Image worker failed. Try a smaller image or another browser.'));
  worker.postMessage({id,...task});
 });
}
export async function inspectImage(original,encoded,signal){
 if(signal?.aborted)throw new DOMException('Cancelled','AbortError');
 const bitmaps=await Promise.all([createImageBitmap(original),createImageBitmap(encoded)]);
 try{
  const [a,b]=bitmaps,scale=Math.min(1,384/a.width,384/a.height),width=Math.max(1,Math.round(a.width*scale)),height=Math.max(1,Math.round(a.height*scale));
  const pixels=bitmaps.map(image=>{const c=document.createElement('canvas');c.width=width;c.height=height;const ctx=c.getContext('2d');ctx.drawImage(image,0,0,width,height);return ctx.getImageData(0,0,width,height).data;});
  let squared=0;for(let i=0;i<pixels[0].length;i++)squared+=(pixels[0][i]-pixels[1][i])**2;
  return {rms:Math.sqrt(squared/pixels[0].length),sameDimensions:a.width===b.width&&a.height===b.height};
 }finally{bitmaps.forEach(b=>b.close());}
}
export async function optimizeImage(file,{format='webp',quality=.88,maxWidth=null,targetBytes=null,maxRms=6,preserveOriginal=false}={},progress=()=>{},signal){
 if(!['webp','jpg','png','avif'].includes(format))throw new Error('Choose WebP, JPG, PNG or AVIF.');
 if(targetBytes!==null&&(!Number.isFinite(targetBytes)||targetBytes<1024))throw new Error('Target size must be at least 1 KB.');
 if(!Number.isFinite(maxRms)||maxRms<0||maxRms>30)throw new Error('Comparison threshold must be between 0 and 30.');
 const mime=`image/${format==='jpg'?'jpeg':format}`,candidates=[],attempts=format==='webp'?[{lossless:true,quality:1},...[.92,.85,.75].map(quality=>({quality}))]:format==='png'?[{quality:1}]:[.92,.85,.75].map(quality=>({quality}));
 for(let i=0;i<attempts.length;i++){
  if(signal?.aborted)throw new DOMException('Cancelled','AbortError');
  const setting=attempts[i];if(setting.lossless&&maxWidth)continue;
  const out=await processImage({file,type:'convert',mime,maxWidth,preserveOriginal,...setting},value=>progress((i+value)/attempts.length),signal);
  const comparison=await inspectImage(file,out.blob,signal);
  candidates.push({...out,...comparison,quality:setting.quality,lossless:!!setting.lossless,acceptable:comparison.rms<=maxRms});
 }
 const acceptable=candidates.filter(c=>c.acceptable&&(!targetBytes||c.blob.size<=targetBytes)).sort((a,b)=>a.blob.size-b.blob.size);
 const chosen=acceptable[0]||candidates.filter(c=>c.acceptable).sort((a,b)=>a.blob.size-b.blob.size)[0];
 if(!chosen)throw new Error('No tested setting met the comparison threshold. Increase tolerance or use PNG/lossless WebP.');
 progress(1);return {...chosen,candidates,targetMet:!targetBytes||chosen.blob.size<=targetBytes,smaller:chosen.blob.size<file.size};
}
