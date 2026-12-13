export async function waitForJob(base,id,signal,onStatus=()=>{},options={}){
 if(!id||!/^[\w-]{1,100}$/.test(id))throw new Error('The server returned an invalid job identifier.');
 const attempts=options.attempts??60,delay=options.delay??2000;let failures=0;
 for(let i=0;i<attempts;i++){
  if(signal?.aborted)throw new DOMException('Stopped waiting for the server','AbortError');
  await new Promise((resolve,reject)=>{const done=()=>{signal?.removeEventListener('abort',abort);resolve();},timer=setTimeout(done,delay);function abort(){clearTimeout(timer);signal?.removeEventListener('abort',abort);reject(new DOMException('Stopped waiting for the server','AbortError'));}signal?.addEventListener('abort',abort,{once:true});});
  let response;try{response=await fetch(`${base}/jobs/${encodeURIComponent(id)}`,{signal});}catch(error){if(error.name==='AbortError')throw error;if(++failures>3)throw new Error('Connection interrupted. Resume this job instead of uploading again.');continue;}
  if(response.status===404)throw new Error('This job expired or was not found. Submit a new conversion.');
  if(!response.ok){if(++failures>3)throw new Error('The server is unavailable. Resume this job later.');continue;}
  const payload=await response.json().catch(()=>null);if(!payload){if(++failures>3)throw new Error('Invalid server response. Resume this job later.');continue;}failures=0;const job=payload.job||payload;
  onStatus(job.status||'processing');if(['done','complete'].includes(job.status))return job;if(job.status==='failed')throw new Error('Server conversion failed. Check the format, password and limits.');
 }
 throw new Error('Still processing. Resume this job to check again; no new upload is needed.');
}
