const bitrates = {
  high:[0,32,40,48,56,64,80,96,112,128,160,192,224,256,320],
  low:[0,8,16,24,32,40,48,56,64,80,96,112,128,144,160],
};

export function removeMp3Id3v1(bytes, { includeId3v2 = false } = {}) {
  const invalid = () => { throw new Error('Unsupported or damaged MP3. Nothing was exported.'); };
  if (bytes.length < 8 || bytes.length > 20 * 1024 * 1024) invalid();
  const hasTag = (offset, a, b, c) => bytes[offset] === a && bytes[offset+1] === b && bytes[offset+2] === c;
  const tagged = bytes.length > 128 && hasTag(bytes.length-128,84,65,71);
  const end = bytes.length - (tagged ? 128 : 0);
  let offset = 0;
  if (hasTag(0,73,68,51)) {
    const version=bytes[3], flags=bytes[5], size=bytes.subarray(6,10);
    if (![2,3,4].includes(version) || size.length!==4 || size.some(value=>value&128)) invalid();
    if (includeId3v2 && (version===2 || bytes[4]!==0 || flags!==0)) throw new Error('Use a standard ID3v2.3 or ID3v2.4 header without special flags. Nothing was exported.');
    offset=10+size.reduce((total,value)=>total*128+value,0)+(version===4 && flags&16?10:0);
  }
  const audioStart=offset;
  let frames=0, sampleRate, version;
  while (offset<end) {
    if (offset+4>end || bytes[offset]!==255 || (bytes[offset+1]&224)!==224 || (bytes[offset+1]&6)!==2) invalid();
    const currentVersion=(bytes[offset+1]>>3)&3;
    if (currentVersion===1) invalid();
    const b=bytes[offset+2];
    const rate=[44100,48000,32000][(b>>2)&3]/(currentVersion===3?1:currentVersion===2?2:4);
    const kbps=(currentVersion===3?bitrates.high:bitrates.low)[b>>4];
    if (!rate || !kbps || (frames && (currentVersion!==version || rate!==sampleRate))) invalid();
    version=currentVersion;sampleRate=rate;
    const length=Math.floor((version===3?144000:72000)*kbps/rate)+((b>>1)&1);
    if (length<4 || offset+length>end) invalid();
    offset+=length;frames++;
  }
  if (offset!==end || frames<2) invalid();
  const removedId3v2=includeId3v2 && audioStart>0;
  return { bytes:bytes.subarray(removedId3v2?audioStart:0,end), removed:tagged || removedId3v2, removedId3v1:tagged, removedId3v2 };
}
