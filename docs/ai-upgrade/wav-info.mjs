export function removeWavInfo(bytes) {
  const invalid = () => { throw new Error('Choose a supported PCM WAV file. Nothing was exported.'); };
  if (bytes.length < 44 || bytes.length > 20 * 1024 * 1024) invalid();
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const tag = offset => String.fromCharCode(...bytes.subarray(offset, offset + 4));
  if (tag(0) !== 'RIFF' || tag(8) !== 'WAVE' || view.getUint32(4, true) !== bytes.length - 8) invalid();
  const header = Uint8Array.from(bytes.subarray(0,12));
  const parts = [header];
  let frameBytes = 0, data = false, removed = 0;
  function chunk(offset, limit) {
    if (offset + 8 > limit) invalid();
    const size = view.getUint32(offset + 4, true), payloadEnd = offset + 8 + size;
    const end = payloadEnd + (size & 1);
    if (end > limit) invalid();
    return { size, payloadEnd, end };
  }
  for (let offset = 12; offset < bytes.length;) {
    const type = tag(offset), { size, payloadEnd, end } = chunk(offset, bytes.length);
    if (type === 'fmt ') {
      if (frameBytes || size !== 16 || view.getUint16(offset + 8,true) !== 1) invalid();
      const channels = view.getUint16(offset + 10,true), rate = view.getUint32(offset + 12,true);
      const bits = view.getUint16(offset + 22,true);
      frameBytes = view.getUint16(offset + 20,true);
      if (!channels || !rate || ![8,16,24,32].includes(bits) || frameBytes !== channels * bits / 8 || view.getUint32(offset + 16,true) !== rate * frameBytes) invalid();
    } else if (type === 'data') {
      if (data || !frameBytes || !size || size % frameBytes) invalid();
      data = true;
    } else if (type === 'LIST' && size >= 4 && tag(offset + 8) === 'INFO') {
      for (let item = offset + 12; item < payloadEnd;) item = chunk(item,payloadEnd).end;
      removed++;
      offset = end;
      continue;
    } else if (!['JUNK','PAD '].includes(type)) invalid();
    parts.push(bytes.subarray(offset,end));
    offset = end;
  }
  if (!data) invalid();
  const length = parts.reduce((total, part) => total + part.length,0);
  new DataView(header.buffer).setUint32(4,length - 8,true);
  return { parts, removed };
}
