export type DuotonePalette = {
  dark: string;
  mid: string;
  light: string;
  accent: string;
};

function hexToRgb(hex: string): [number, number, number] {
  let clean = hex.replace('#', '');
  if (clean.length === 3) {
    clean = clean.split('').map((c) => c + c).join('');
  }
  const num = parseInt(clean, 16);
  if (isNaN(num)) return [0, 0, 0];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

export function getProcessedPhotoCanvas(options: {
  image: HTMLImageElement;
  crop: { x: number; y: number; scale: number; focusX?: number; focusY?: number };
  width: number;
  height: number;
  palette: DuotonePalette;
  enableDuotone: boolean;
  isFastPreview?: boolean;
}): HTMLCanvasElement {
  const { image, crop, width, height, palette, enableDuotone, isFastPreview = false } = options;

  const renderW = isFastPreview ? Math.min(width, 360) : width;
  const renderH = isFastPreview ? Math.min(height, 360) : height;

  const canvas = document.createElement('canvas');
  canvas.width = renderW;
  canvas.height = renderH;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return canvas;

  const sourceWidth = image.naturalWidth || image.width || 400;
  const sourceHeight = image.naturalHeight || image.height || 400;
  const focusX = crop.focusX ?? 0;
  const focusY = crop.focusY ?? 0;

  const baseScale = Math.min(renderW / sourceWidth, renderH / sourceHeight);
  const fitScale = baseScale * crop.scale;

  const drawWidth = sourceWidth * fitScale;
  const drawHeight = sourceHeight * fitScale;
  const offsetX = renderW / 2 - drawWidth / 2 + (crop.x + focusX) * renderW * 0.28;
  const offsetY = renderH / 2 - drawHeight / 2 + (crop.y + focusY) * renderH * 0.28;

  ctx.clearRect(0, 0, renderW, renderH);
  ctx.drawImage(image, offsetX, offsetY, drawWidth, drawHeight);

  if (!enableDuotone) {
    return canvas;
  }

  const imageData = ctx.getImageData(0, 0, renderW, renderH);
  const data = imageData.data;
  const len = data.length;

  const darkRgb = hexToRgb(palette.dark);
  const midRgb = hexToRgb(palette.mid);
  const lightRgb = hexToRgb(palette.light);
  const accentRgb = hexToRgb(palette.accent);

  const gray = new Uint8ClampedArray(renderW * renderH);

  for (let i = 0; i < len; i += 4) {
    const alpha = data[i + 3];
    if (alpha > 20) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      gray[i / 4] = Math.round(0.299 * r + 0.587 * g + 0.114 * b);
    } else {
      gray[i / 4] = 0;
    }
  }

  for (let y = 0; y < renderH; y += 1) {
    for (let x = 0; x < renderW; x += 1) {
      const idx = y * renderW + x;
      const pixelIdx = idx * 4;
      const alpha = data[pixelIdx + 3];

      // Preserve transparent background for clean subjects
      if (alpha < 20) {
        continue;
      }

      const lum = gray[idx];
      let gx = 0;
      let gy = 0;

      if (x > 0 && x < renderW - 1 && y > 0 && y < renderH - 1) {
        const top = (y - 1) * renderW;
        const mid = y * renderW;
        const bot = (y + 1) * renderW;

        gx =
          -gray[top + x - 1] + gray[top + x + 1] -
          2 * gray[mid + x - 1] + 2 * gray[mid + x + 1] -
          gray[bot + x - 1] + gray[bot + x + 1];

        gy =
          -gray[top + x - 1] - 2 * gray[top + x] - gray[top + x + 1] +
          gray[bot + x - 1] + 2 * gray[bot + x] + gray[bot + x + 1];
      }

      const edge = Math.sqrt(gx * gx + gy * gy);
      const isEdge = edge > (isFastPreview ? 65 : 48);

      let targetR: number, targetG: number, targetB: number;

      if (isEdge) {
        targetR = accentRgb[0];
        targetG = accentRgb[1];
        targetB = accentRgb[2];
      } else if (lum < 95) {
        targetR = darkRgb[0];
        targetG = darkRgb[1];
        targetB = darkRgb[2];
      } else if (lum < 185) {
        targetR = midRgb[0];
        targetG = midRgb[1];
        targetB = midRgb[2];
      } else {
        targetR = lightRgb[0];
        targetG = lightRgb[1];
        targetB = lightRgb[2];
      }

      data[pixelIdx] = targetR;
      data[pixelIdx + 1] = targetG;
      data[pixelIdx + 2] = targetB;
      data[pixelIdx + 3] = alpha; // Keep transparent alpha!
    }
  }

  ctx.putImageData(imageData, 0, 0);
  return canvas;
}
