/**
 * Compresses an uploaded browser File into a compact JPEG Data URL so it fits safely
 * inside browser localStorage and Cloud Firestore's 1 MB document limit.
 */
export async function compressImageFile(
  file: File,
  options: { maxDimension?: number; quality?: number; maxChars?: number } = {}
): Promise<string> {
  const { maxDimension = 900, quality = 0.76, maxChars = 180_000 } = options;

  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Failed to read image file.'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });

  // Skip canvas compression for tiny SVGs or images already under ~90 KB
  if (file.type === 'image/svg+xml' || rawDataUrl.length < 110_000) {
    return rawDataUrl;
  }

  return new Promise<string>((resolve) => {
    const img = new Image();
    img.onload = () => {
      const renderScaled = (limitDim: number, q: number): string => {
        let { width, height } = img;
        if (width > limitDim || height > limitDim) {
          if (width >= height) {
            height = Math.round((height * limitDim) / width);
            width = limitDim;
          } else {
            width = Math.round((width * limitDim) / height);
            height = limitDim;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, width);
        canvas.height = Math.max(1, height);
        const ctx = canvas.getContext('2d');
        if (!ctx) return rawDataUrl;

        // Fill white behind transparent PNGs before JPEG encoding
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        return canvas.toDataURL('image/jpeg', q);
      };

      try {
        let compressed = renderScaled(maxDimension, quality);
        if (compressed.length > maxChars) {
          compressed = renderScaled(Math.min(maxDimension, 680), 0.62);
        }
        resolve(compressed.length < rawDataUrl.length ? compressed : rawDataUrl);
      } catch {
        resolve(rawDataUrl);
      }
    };
    img.onerror = () => resolve(rawDataUrl);
    img.src = rawDataUrl;
  });
}
