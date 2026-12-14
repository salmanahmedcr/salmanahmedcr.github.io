const signature = [137, 80, 78, 71, 13, 10, 26, 10];
const privateKeys = new Set(['author', 'comment', 'description', 'software', 'title', 'creation time']);
const table = Uint32Array.from({ length: 256 }, (_, index) => {
  let crc = index;
  for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0);
  return crc >>> 0;
});

export function pngCrc(bytes) {
  let crc = 0xffffffff;
  for (const byte of bytes) crc = (crc >>> 8) ^ table[(crc ^ byte) & 255];
  return (crc ^ 0xffffffff) >>> 0;
}

export function reviewPng(bytes, removed = []) {
  if (bytes.length > 10 * 1024 * 1024) throw new Error('Choose a PNG of at most 10 MB.');
  if (!signature.every((byte, index) => bytes[index] === byte)) throw new Error('Not a PNG file.');
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const fields = [], parts = [bytes.subarray(0, 8)];
  let offset = 8, ended = false, image = false;
  let width, height;
  while (offset + 12 <= bytes.length) {
    const length = view.getUint32(offset);
    const end = offset + 12 + length;
    if (end > bytes.length) throw new Error('Truncated PNG chunk.');
    const type = String.fromCharCode(...bytes.subarray(offset + 4, offset + 8));
    if (!/^[A-Za-z]{4}$/.test(type) || pngCrc(bytes.subarray(offset + 4, end - 4)) !== view.getUint32(end - 4)) throw new Error('Damaged PNG chunk.');
    if ((offset === 8) !== (type === 'IHDR')) throw new Error('Invalid PNG header.');
    if (type === 'IHDR') {
      if (length !== 13) throw new Error('Invalid PNG dimensions.');
      width = view.getUint32(offset + 8);
      height = view.getUint32(offset + 12);
      if (!width || !height || width * height > 16e6) throw new Error('Use an image of at most 16 megapixels.');
    }
    if (['caBX', 'acTL', 'fdAT', 'fcTL'].includes(type)) throw new Error('Signed PNGs and animated PNGs are not supported.');
    if (type === 'IDAT') image = true;
    const data = bytes.subarray(offset + 8, end - 4);
    const separator = data.subarray(0, 80).indexOf(0);
    if (type === 'tIME' && length !== 7) throw new Error('Invalid PNG timestamp chunk.');
    const key = type === 'tIME' ? 'Last modification time' : separator > 0 && ['tEXt', 'zTXt', 'iTXt'].includes(type) ?
      String.fromCharCode(...data.subarray(0, separator)) : '';
    const removable = type === 'tIME' || privateKeys.has(key.toLowerCase());
    if (key) fields.push({ key, type, removable });
    if (!removable || !removed.includes(key)) parts.push(bytes.subarray(offset, end));
    if (type === 'IEND') {
      ended = length === 0 && end === bytes.length;
      break;
    }
    offset = end;
  }
  if (!image || !ended) throw new Error('PNG image data or end marker is missing.');
  return { fields, parts, width, height };
}
