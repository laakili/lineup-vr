/**
 * Compresse une image côté client via Canvas.
 * Retourne une data URL base64 JPEG.
 */
export async function compressImage(
  file: File,
  maxWidth  = 1600,
  maxHeight = 900,
  quality   = 0.78,
): Promise<{ dataUrl: string; sizeKb: number }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const blobUrl = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(blobUrl);

      let { width, height } = img;

      // Redimensionner en gardant le ratio
      if (width > maxWidth) {
        height = Math.round((height * maxWidth) / width);
        width  = maxWidth;
      }
      if (height > maxHeight) {
        width  = Math.round((width * maxHeight) / height);
        height = maxHeight;
      }

      const canvas = document.createElement("canvas");
      canvas.width  = width;
      canvas.height = height;

      const ctx = canvas.getContext("2d");
      if (!ctx) { reject(new Error("Canvas context unavailable")); return; }

      ctx.drawImage(img, 0, 0, width, height);

      const dataUrl = canvas.toDataURL("image/jpeg", quality);
      // base64 overhead ≈ 4/3 → actual bytes ≈ dataUrl.length * 0.75
      const sizeKb = Math.round((dataUrl.length * 0.75) / 1024);

      resolve({ dataUrl, sizeKb });
    };

    img.onerror = () => {
      URL.revokeObjectURL(blobUrl);
      reject(new Error("Impossible de lire l'image"));
    };

    img.src = blobUrl;
  });
}

/** Vérifie si une chaîne est une data URL (image uploadée) */
export function isDataUrl(url: string) {
  return url.startsWith("data:");
}
