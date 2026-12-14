import { reviewPng } from './png-privacy.mjs';
import { reviewJpegComments } from './jpeg-comments.mjs';
import { reviewGifComments } from './gif-comments.mjs';
import { reviewWebpXmp } from './webp-xmp.mjs';

self.onmessage = ({ data: { buffer, remove } }) => {
  try {
    const input = new Uint8Array(buffer);
    const jpeg = input[0] === 255 && input[1] === 216;
    const gif = input[0] === 71 && input[1] === 73 && input[2] === 70;
    const webp = String.fromCharCode(...input.subarray(0,4)) === 'RIFF';
    const review = jpeg ? reviewJpegComments : gif ? reviewGifComments : webp ? reviewWebpXmp : reviewPng;
    const before = review(input, remove);
    const output = new Uint8Array(before.parts.reduce((size, part) => size + part.length, 0));
    let offset = 0;
    for (const part of before.parts) { output.set(part, offset); offset += part.length; }
    const after = review(output).fields;
    self.postMessage({ before: before.fields, after, buffer: output.buffer, edited: output.length < input.length, width: before.width, height: before.height, jpeg, gif, webp }, [output.buffer]);
  } catch (error) {
    self.postMessage({ error: error.message || 'The PNG could not be verified.' });
  }
};
