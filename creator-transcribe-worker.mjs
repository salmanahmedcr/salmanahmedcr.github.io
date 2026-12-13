self.onmessage = async ({data}) => {
  try {
    const { env, pipeline } = await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.6/dist/transformers.min.js');
    env.allowLocalModels = false;
    env.backends.onnx.wasm.numThreads = 1;
    const transcribe = await pipeline('automatic-speech-recognition','Xenova/whisper-tiny.en',{
      revision:'79fb389fc764e7c395bd330e9531d9d32ada7049', device:'wasm', dtype:'q8',
      progress_callback:event => { if (event.status === 'progress') self.postMessage({progress: event.progress}); },
    });
    self.postMessage({working:true});
    const result = await transcribe(new Float32Array(data),{return_timestamps:true,chunk_length_s:25,stride_length_s:4});
    self.postMessage({chunks:result.chunks || []});
  } catch {
    self.postMessage({error:'The speech model could not finish. Check your connection, try a shorter file, or try a current browser.'});
  }
};
