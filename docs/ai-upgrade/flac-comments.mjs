export function removeFlacComments(bytes) {
  const invalid=()=>{throw new Error('Unsupported or damaged native FLAC. Nothing was exported.');};
  if (bytes.length<45 || bytes.length>20*1024*1024 || String.fromCharCode(...bytes.subarray(0,4))!=='fLaC') invalid();
  const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength), kept=[];
  let offset=4, last=false, removed=false;
  while(!last){
    if(offset+4>bytes.length || kept.length>4096)invalid();
    const flags=bytes[offset], type=flags&127, size=(bytes[offset+1]<<16)+(bytes[offset+2]<<8)+bytes[offset+3];
    const start=offset+4,end=start+size;
    if(end>bytes.length || (offset===4 ? type!==0 || size!==34 : type===0) || type===2 || type>6)invalid();
    if(type===4){
      if(removed || size<8)invalid();
      const vendor=view.getUint32(start,true);
      let cursor=start+4+vendor;
      if(cursor+4>end)invalid();
      const count=view.getUint32(cursor,true);
      cursor+=4;
      if(count>Math.floor((end-cursor)/4))invalid();
      for(let i=0;i<count;i++){
        if(cursor+4>end)invalid();
        cursor+=4+view.getUint32(cursor,true);
        if(cursor>end)invalid();
      }
      if(cursor!==end)invalid();
      removed=true;
    }else kept.push(bytes.subarray(offset,end));
    last=Boolean(flags&128);
    offset=end;
  }
  if(offset+2>=bytes.length || bytes[offset]!==255 || (bytes[offset+1]&254)!==248)invalid();
  const parts=[bytes.subarray(0,4)];
  for(const [index,block] of kept.entries()){
    const flag=(block[0]&127) | (index===kept.length-1?128:0);
    if (flag===block[0]) parts.push(block);
    else parts.push(Uint8Array.of(flag),block.subarray(1));
  }
  parts.push(bytes.subarray(offset));
  return {parts,removed};
}
