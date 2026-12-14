export function reviewJpegComments(bytes, removed = []) {
  if (bytes.length > 10 * 1024 * 1024) throw new Error('Choose a JPEG of at most 10 MB.');
  if (bytes[0] !== 255 || bytes[1] !== 216) throw new Error('Not a JPEG file.');
  const fields = [], parts = [bytes.subarray(0, 2)];
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let offset = 2, width, height;
  while (offset + 4 <= bytes.length) {
    if (bytes[offset] !== 255) break;
    const marker = bytes[offset + 1];
    const length = view.getUint16(offset + 2), end = offset + 2 + length;
    if (length < 2 || end > bytes.length) break;
    if (marker === 0xeb) throw new Error('JPEGs with APP11 data are not supported.');
    if (marker === 0xc0 && length >= 8 && !width) {
      height = view.getUint16(offset + 5);
      width = view.getUint16(offset + 7);
      if (!width || !height || width * height > 16e6) throw new Error('Use an image of at most 16 megapixels.');
    }
    if (marker === 0xda && width) {
      // Accept only a single entropy scan, with stuffing and restart markers.
      for (let index = end; index < bytes.length - 1; index++) {
        if (bytes[index] !== 255) continue;
        const next = bytes[++index];
        if (next === 0 || (next >= 0xd0 && next <= 0xd7)) continue;
        if (next !== 0xd9 || index !== bytes.length - 1) break;
        parts.push(bytes.subarray(offset));
        return { fields, parts, width, height };
      }
      break;
    }
    if (marker === 0xfe) fields.push({ key:'JPEG comment', type:'COM', removable:true });
    if (marker !== 0xfe || !removed.includes('JPEG comment')) parts.push(bytes.subarray(offset, end));
    offset = end;
  }
  throw new Error('Use a supported single-scan baseline JPEG. Nothing was exported.');
}
