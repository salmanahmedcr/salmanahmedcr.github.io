export function reviewGifComments(bytes, removed = []) {
  const invalid = () => { throw new Error('Unsupported or damaged GIF. Nothing was exported.'); };
  if (bytes.length < 14 || bytes.length > 10 * 1024 * 1024 || !/^GIF8[79]a$/.test(String.fromCharCode(...bytes.subarray(0,6)))) invalid();
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const width = view.getUint16(6,true), height = view.getUint16(8,true);
  if (!width || !height || width * height > 16e6) invalid();
  const palette = flags => flags & 128 ? 3 << ((flags & 7) + 1) : 0;
  let offset = 13 + palette(bytes[10]), images = 0, start = 0, comments = 0;
  const parts = [];
  function blocks() {
    while (offset < bytes.length) {
      const size = bytes[offset++];
      if (!size) return;
      offset += size;
    }
    invalid();
  }
  while (offset < bytes.length) {
    const block = offset, tag = bytes[offset++];
    if (tag === 0x3b && offset === bytes.length && images) {
      parts.push(bytes.subarray(start));
      return {width,height,parts,fields:comments ? [{key:'GIF comments',type:'Comment',removable:true}] : []};
    }
    if (tag === 0x2c) {
      if (offset + 9 >= bytes.length) invalid();
      offset += 9 + palette(bytes[offset + 8]);
      if (bytes[offset] < 2 || bytes[offset] > 8 || offset >= bytes.length) invalid();
      offset++;
      blocks();
      images++;
    } else if (tag === 0x21) {
      const label = bytes[offset++];
      if (label === 0xff) {
        const id = String.fromCharCode(...bytes.subarray(offset + 1, offset + 12));
        if (bytes[offset] !== 11 || !['NETSCAPE2.0','ANIMEXTS1.0'].includes(id)) invalid();
      } else if (label !== 0xfe && !(label === 0xf9 && bytes[offset] === 4 && bytes[offset + 5] === 0)) invalid();
      blocks();
      if (label === 0xfe) {
        comments++;
        if (removed.includes('GIF comments')) { parts.push(bytes.subarray(start,block)); start = offset; }
      }
    } else invalid();
  }
  invalid();
}
