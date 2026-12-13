const cancelled = new Set();

self.onmessage = async (event) => {
  const { id, type, file, mime, quality, maxWidth, targetBytes, lossless, allowResize, preserveOriginal = false } = event.data || {};
  if (!id) return;
  let bitmap;
  try {
    if (!file || file.size > 50 * 1024 * 1024) throw new Error("Choose an image under 50 MB.");
    if (maxWidth && (!Number.isFinite(maxWidth) || maxWidth < 1)) throw new Error("Maximum width must be a positive number.");
    bitmap = await createImageBitmap(file);
    if (cancelled.has(id)) throw new DOMException("Conversion cancelled.", "AbortError");
    const normalized = await render(bitmap, file, type, mime, quality, maxWidth, targetBytes, id, lossless, allowResize, preserveOriginal);
    self.postMessage({ id, ok: true, blob: normalized.blob, width: normalized.width, height: normalized.height });
  } catch (error) {
    self.postMessage({ id, ok: false, name: error.name, error: error.message || "Image processing failed." });
  } finally {
    bitmap?.close?.();
    cancelled.delete(id);
  }
};

function canvasFor(width, height) {
  if (!self.OffscreenCanvas) throw new Error("Web Worker image processing is unavailable in this browser.");
  return new OffscreenCanvas(Math.max(1, Math.round(width)), Math.max(1, Math.round(height)));
}

async function render(bitmap, sourceFile, type, mime, quality, maxWidth, targetBytes, id, lossless, allowResize=false, preserveOriginal=false) {
  if (bitmap.width * bitmap.height > 40000000) throw new Error("Images above 40 megapixels must be resized before processing.");
  if (lossless && type === "target") throw new Error("Lossless mode cannot guarantee a target size. Disable the target preset or choose lossy mode.");
  if (lossless && maxWidth && maxWidth < bitmap.width) throw new Error("Clear maximum width to preserve original pixels in lossless mode.");
  const scaleForWidth = maxWidth ? Math.min(1, maxWidth / bitmap.width) : 1;
  let scale = scaleForWidth;
  let qualityValue = Math.min(0.98, Math.max(0.35, Number(quality) || 0.88));
  let best = null;
  const attempts = type === "target" ? 12 : 1;
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    if (cancelled.has(id)) throw new DOMException("Conversion cancelled.", "AbortError");
    const canvas = canvasFor(bitmap.width * scale, bitmap.height * scale);
    const ctx = canvas.getContext("2d", { alpha: mime !== "image/jpeg" });
    if (mime === "image/jpeg") {
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    let blob;
    if ((mime === "image/webp" && lossless) || mime === "image/avif") {
      const { encode } = await import(mime === "image/avif" ? "./vendor/codecs/avif.mjs" : "./vendor/codecs/webp.mjs");
      const pixels = ctx.getImageData(0,0,canvas.width,canvas.height);
      const buffer = await encode(pixels, mime === "image/avif" ? {quality:qualityValue*100,speed:6} : {lossless:1,exact:1,quality:100});
      blob = new Blob([buffer],{type:mime});
    } else blob = await canvas.convertToBlob({ type: mime, quality: qualityValue });
    if (blob.type !== mime) throw new Error("This browser cannot encode the selected image format. Choose PNG, JPG or WebP.");
    best = { blob, width: canvas.width, height: canvas.height };
    self.postMessage({ id, progress: (attempt + 1) / attempts });
    if (type !== "target" || blob.size <= targetBytes) break;
    qualityValue = Math.max(0.35, qualityValue - 0.06);
    if(allowResize)scale *= 0.88;
  }
  if (type === "target" && best.blob.size > targetBytes) throw new Error("The target size could not be reached within the quality and dimension limits. Choose a larger target size.");
  if (preserveOriginal && mime === "image/png" && sourceFile.type === "image/png" && type === "convert" && best.width === bitmap.width && best.height === bitmap.height && sourceFile.size <= best.blob.size) {
    return { blob: sourceFile, width: bitmap.width, height: bitmap.height };
  }
  return best;
};

self.addEventListener("message", (event) => {
  if (event.data?.cancel) cancelled.add(event.data.cancel);
});
