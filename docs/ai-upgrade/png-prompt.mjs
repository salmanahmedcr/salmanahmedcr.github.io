import { reviewPng } from './png-privacy.mjs';

const limit=256*1024;
const keys=new Set(['prompt','workflow','parameters']);
const utf8=new TextDecoder('utf-8',{fatal:true});
const latin1=bytes=>Array.from(bytes,b=>String.fromCharCode(b)).join('');

async function inflate(bytes,budget){
  const reader=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate')).getReader();
  const output=new Uint8Array(budget);let length=0;
  try{
    for(;;){const {done,value}=await reader.read();if(done)return output.subarray(0,length);
      if(length+value.length>budget)throw new Error('Embedded text exceeds the inspection limit.');
      output.set(value,length);length+=value.length;}
  }finally{await reader.cancel().catch(()=>{});}
}

export async function inspectPngPrompt(bytes){
  const {parts}=reviewPng(bytes);
  const fields=[];let remaining=limit;
  for(const part of parts.slice(1)){
    const type=latin1(part.subarray(4,8));
    if(!['tEXt','zTXt','iTXt'].includes(type))continue;
    const data=part.subarray(8,-4), zero=data.subarray(0,80).indexOf(0);
    if(zero<1)continue;
    const key=latin1(data.subarray(0,zero)).toLowerCase();
    if(!keys.has(key))continue;
    if(fields.length>=20)throw new Error('Too many matching fields to inspect.');
    let body=data.subarray(zero+1), compressed=false;
    if(type==='zTXt'){
      if(body[0]!==0)throw new Error('Unsupported PNG text compression.');
      compressed=true;body=body.subarray(1);
    }
    if(type==='iTXt'){
      if(![0,1].includes(body[0]) || body[1]!==0)throw new Error('Invalid PNG international text.');
      compressed=body[0]===1;
      const language=body.indexOf(0,2), keyword=language<0?-1:body.indexOf(0,language+1);
      if(keyword<0)throw new Error('Invalid PNG international text.');
      body=body.subarray(keyword+1);
    }
    if(compressed)body=await inflate(body,remaining);
    if(body.length>remaining)throw new Error('Embedded text exceeds the inspection limit.');
    remaining-=body.length;
    fields.push({key,value:type==='iTXt'?utf8.decode(body):latin1(body)});
  }
  return fields;
}
