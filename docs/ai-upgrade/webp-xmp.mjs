export function reviewWebpXmp(bytes, removed = []) {
  const invalid = () => { throw new Error('Use a supported extended still WebP. Nothing was exported.'); };
  if (bytes.length < 30 || bytes.length > 10 * 1024 * 1024) invalid();
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const tag = offset => String.fromCharCode(...bytes.subarray(offset,offset+4));
  if (tag(0) !== 'RIFF' || tag(8) !== 'WEBP' || view.getUint32(4,true) !== bytes.length-8 || tag(12) !== 'VP8X' || view.getUint32(16,true) !== 10 || (bytes[20] & 0xc3)) invalid();
  const dimension = offset => 1 + bytes[offset] + 256 * bytes[offset+1] + 65536 * bytes[offset+2];
  const width = dimension(24), height = dimension(27);
  if (width * height > 16e6) invalid();
  const head = bytes.slice(0,30), parts = [head], seen = new Set();
  for (let offset=30; offset<bytes.length;) {
    if (offset+8>bytes.length) invalid();
    const type=tag(offset), size=view.getUint32(offset+4,true), end=offset+8+size+(size&1);
    if (end>bytes.length || ((size&1) && bytes[end-1]!==0) || seen.has(type) || !['ICCP','ALPH','VP8 ','VP8L','EXIF','XMP '].includes(type)) invalid();
    seen.add(type);
    if (type!=='XMP ' || !removed.includes('WebP XMP')) parts.push(bytes.subarray(offset,end));
    offset=end;
  }
  if (seen.has('VP8 ')===seen.has('VP8L') || seen.has('XMP ')!==Boolean(bytes[20]&4) || seen.has('EXIF')!==Boolean(bytes[20]&8) || seen.has('ICCP')!==Boolean(bytes[20]&32)) invalid();
  const fields=seen.has('XMP ')?[{key:'WebP XMP',type:'XMP',removable:true}]:[];
  if (fields.length && removed.includes('WebP XMP')) head[20]&=~4;
  new DataView(head.buffer).setUint32(4,parts.reduce((size,part)=>size+part.length,0)-8,true);
  return {fields,parts,width,height};
}
