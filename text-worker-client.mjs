export function runTextWorker(kind,args,{signal,timeout=1500}={}){
 if(signal?.aborted)return Promise.reject(new DOMException('Cancelled','AbortError'));
 return new Promise((resolve,reject)=>{const worker=new Worker('/text-worker.mjs',{type:'module'});let timer;
 const abort=()=>finish(new DOMException('Cancelled','AbortError'));
 const finish=(error,result)=>{clearTimeout(timer);clearTimeout(overall);worker.terminate();signal?.removeEventListener('abort',abort);error?reject(error):resolve(result);};
 const arm=loading=>{clearTimeout(timer);timer=setTimeout(()=>finish(new Error(loading?'Tool assets could not load in time. Check your connection and try again.':kind==='replace'||kind==='regex'?'Pattern exceeded the time limit. Simplify it or shorten the input.':'Processing exceeded the time limit. Use a smaller input and try again.')),loading?60000:timeout);};
 const overall=setTimeout(()=>finish(new Error('Tool timed out. Check your connection and try again.')),90000);
 arm(true);
 signal?.addEventListener('abort',abort,{once:true});worker.onerror=()=>finish(new Error('Processing failed. Check the input and try again.'));
 worker.onmessage=({data})=>{if(data.phase){arm(data.phase==='loading');return;}finish(data.ok?null:new Error(data.error),data.result);};worker.postMessage({kind,args});
 });
}
