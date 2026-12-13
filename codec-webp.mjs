import encode, { init } from '@jsquash/webp/encode.js';
await init(undefined,{locateFile:name=>new URL(`/vendor/codecs/${name}`,self.location.origin).href});
export { encode };
