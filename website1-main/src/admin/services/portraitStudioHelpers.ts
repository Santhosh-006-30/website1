export const ALLOWED_STUDIO_SIZE = 800;

interface ForegroundBounds {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
  centerX: number;
  width: number;
  height: number;
  touchesLeft: boolean;
  touchesRight: boolean;
}

/**
 * Scan the transparent foreground PNG alpha channel to find the tight subject bounds
 * and horizontal center of mass so every uploaded portrait has uniform bust framing.
 */
function measureForegroundBounds(image: ImageBitmap): ForegroundBounds {
  const probeCanvas = document.createElement('canvas');
  probeCanvas.width = image.width;
  probeCanvas.height = image.height;
  const probeCtx = probeCanvas.getContext('2d');
  if (!probeCtx) {
    throw new Error('Could not initialize canvas context for mask measurement.');
  }

  probeCtx.drawImage(image, 0, 0);
  const { data, width, height } = probeCtx.getImageData(0, 0, image.width, image.height);

  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;
  let opaquePixels = 0;
  let weightedX = 0;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const alpha = data[(y * width + x) * 4 + 3];
      if (alpha > 24) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        opaquePixels++;
        weightedX += x;
      }
    }
  }

  const totalPixels = width * height;
  if (maxX < minX || maxY < minY || opaquePixels < totalPixels * 0.008) {
    throw new Error('Could not detect a clear portrait subject. Try a clearer photo or disable auto studio background.');
  }

  // Use upper torso/head midpoint so leaning arms do not push the face off-center
  const upperBandLimit = minY + (maxY - minY) * 0.55;
  let upperCount = 0;
  let upperWeightedX = 0;
  for (let y = minY; y <= Math.min(height - 1, Math.round(upperBandLimit)); y++) {
    for (let x = minX; x <= maxX; x++) {
      const alpha = data[(y * width + x) * 4 + 3];
      if (alpha > 40) {
        upperWeightedX += x;
        upperCount++;
      }
    }
  }

  const bboxCenterX = (minX + maxX) / 2;
  const massCenterX = upperCount > 0 ? upperWeightedX / upperCount : weightedX / opaquePixels;
  const centerX = bboxCenterX * 0.45 + massCenterX * 0.55;

  return {
    minX,
    minY,
    maxX,
    maxY,
    centerX,
    width: Math.max(1, maxX - minX + 1),
    height: Math.max(1, maxY - minY + 1),
    touchesLeft: minX <= 3,
    touchesRight: maxX >= width - 4,
  };
}

/**
 * Paint the Midnight Sapphire studio radial gradient and subtle rim aura behind the subject.
 */
function paintMidnightSapphireBackdrop(ctx: CanvasRenderingContext2D, size: number): void {
  ctx.fillStyle = '#050D18';
  ctx.fillRect(0, 0, size, size);

  const primaryGlow = ctx.createRadialGradient(
    size * 0.5,
    size * 0.36,
    size * 0.04,
    size * 0.5,
    size * 0.44,
    size * 0.68,
  );
  primaryGlow.addColorStop(0, '#16325C');
  primaryGlow.addColorStop(0.36, '#0E213F');
  primaryGlow.addColorStop(0.7, '#09162B');
  primaryGlow.addColorStop(1, '#050D18');
  ctx.fillStyle = primaryGlow;
  ctx.fillRect(0, 0, size, size);

  // Soft studio rim separation behind dark hair and dark formal blazers
  const rimGlow = ctx.createRadialGradient(
    size * 0.5,
    size * 0.4,
    size * 0.02,
    size * 0.5,
    size * 0.4,
    size * 0.38,
  );
  rimGlow.addColorStop(0, 'rgba(62, 114, 186, 0.16)');
  rimGlow.addColorStop(0.55, 'rgba(31, 66, 118, 0.08)');
  rimGlow.addColorStop(1, 'rgba(5, 13, 24, 0)');
  ctx.fillStyle = rimGlow;
  ctx.fillRect(0, 0, size, size);
}

/**
 * Feather any cropped left/right photo borders on the isolated foreground layer
 * so wide-shoulder portraits never show hard vertical sleeve cutoff lines.
 */
function featherClippedEdges(
  source: ImageBitmap,
  touchesLeft: boolean,
  touchesRight: boolean,
): HTMLCanvasElement | ImageBitmap {
  if (!touchesLeft && !touchesRight) {
    return source;
  }

  const fgCanvas = document.createElement('canvas');
  fgCanvas.width = source.width;
  fgCanvas.height = source.height;
  const fgCtx = fgCanvas.getContext('2d');
  if (!fgCtx) {
    return source;
  }

  fgCtx.drawImage(source, 0, 0);
  fgCtx.globalCompositeOperation = 'destination-in';

  const featherRatio = Math.min(0.12, Math.max(18 / source.width, 0.045));
  const maskGradient = fgCtx.createLinearGradient(0, 0, source.width, 0);
  maskGradient.addColorStop(0, touchesLeft ? 'rgba(0,0,0,0)' : 'rgba(0,0,0,1)');
  maskGradient.addColorStop(featherRatio, 'rgba(0,0,0,1)');
  maskGradient.addColorStop(1 - featherRatio, 'rgba(0,0,0,1)');
  maskGradient.addColorStop(1, touchesRight ? 'rgba(0,0,0,0)' : 'rgba(0,0,0,1)');

  fgCtx.fillStyle = maskGradient;
  fgCtx.fillRect(0, 0, source.width, source.height);

  return fgCanvas;
}

/**
 * Composite a transparent foreground person cutout onto an 800x800 Midnight Sapphire studio portrait.
 */
export async function composeStudioBackdropAndPerson(
  foregroundPng: Blob,
  size = ALLOWED_STUDIO_SIZE,
): Promise<Blob> {
  const bitmap = await createImageBitmap(foregroundPng);
  try {
    const bounds = measureForegroundBounds(bitmap);

    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not initialize studio portrait canvas context.');
    }

    paintMidnightSapphireBackdrop(ctx, size);

    // Match the bust framing of existing /assets/members/*.jpg portraits (~9% headroom)
    const topMargin = size * 0.09;
    const availableHeight = size - topMargin;
    const isTallFullOrWaistShot = bounds.height / bounds.width > 1.32;
    const effectiveSubjectHeight = isTallFullOrWaistShot ? bounds.height * 0.78 : bounds.height;

    const scaleByHeight = availableHeight / effectiveSubjectHeight;
    const maxWidthFactor = bounds.touchesLeft && bounds.touchesRight ? 1.0 : 0.88;
    const scaleByWidth = (size * maxWidthFactor) / bounds.width;
    const scale = Math.min(scaleByHeight, scaleByWidth);

    const drawWidth = bitmap.width * scale;
    const drawHeight = bitmap.height * scale;

    const destX = size * 0.5 - bounds.centerX * scale;
    const scaledBottomGap = size - (topMargin + (bounds.maxY - bounds.minY) * scale);

    // Anchor torso cleanly to the bottom edge if full-height or nearly touching bottom
    const destY =
      scaledBottomGap > 0 && scaledBottomGap < size * 0.08
        ? size - bounds.maxY * scale
        : topMargin - bounds.minY * scale;

    // Feather only when a cropped sleeve edge ends inside the canvas frame
    const leftStoppedInside = bounds.touchesLeft && destX > 2;
    const rightStoppedInside = bounds.touchesRight && destX + drawWidth < size - 2;
    const drawSource = featherClippedEdges(bitmap, leftStoppedInside, rightStoppedInside);

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(drawSource, destX, destY, drawWidth, drawHeight);

    // Subtle bottom vignette matching Leadership & Team cards
    const bottomVignette = ctx.createLinearGradient(0, size * 0.76, 0, size);
    bottomVignette.addColorStop(0, 'rgba(5, 11, 21, 0)');
    bottomVignette.addColorStop(1, 'rgba(5, 11, 21, 0.44)');
    ctx.fillStyle = bottomVignette;
    ctx.fillRect(0, size * 0.76, size, size * 0.24);

    return await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (blob) => {
          if (blob) {
            resolve(blob);
          } else {
            reject(new Error('Failed to export Midnight Sapphire studio JPEG.'));
          }
        },
        'image/jpeg',
        0.92,
      );
    });
  } finally {
    bitmap.close();
  }
}

/**
 * Convert a MediaPipe floating-point confidence mask into a clean transparent foreground PNG
 * with smoothstep edge refinement for reliable offline/self-hosted segmentation fallback.
 */
export async function buildForegroundPngFromConfidenceMask(
  sourceBlob: Blob,
  confidenceMask: Float32Array,
  maskWidth: number,
  maskHeight: number,
): Promise<Blob> {
  const bitmap = await createImageBitmap(sourceBlob);
  try {
    const width = bitmap.width;
    const height = bitmap.height;

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not initialize canvas context for mask composition.');
    }

    ctx.drawImage(bitmap, 0, 0, width, height);
    const imgData = ctx.getImageData(0, 0, width, height);
    const pixels = imgData.data;

    // Sample bilinearly when mask dimensions differ from prepared image dimensions
    const low = 0.22;
    const high = 0.72;
    const scaleX = maskWidth / width;
    const scaleY = maskHeight / height;

    for (let y = 0; y < height; y++) {
      const sy = Math.min(maskHeight - 1, Math.max(0, y * scaleY));
      const y0 = Math.floor(sy);
      const y1 = Math.min(maskHeight - 1, y0 + 1);
      const fy = sy - y0;

      for (let x = 0; x < width; x++) {
        const sx = Math.min(maskWidth - 1, Math.max(0, x * scaleX));
        const x0 = Math.floor(sx);
        const x1 = Math.min(maskWidth - 1, x0 + 1);
        const fx = sx - x0;

        const m00 = confidenceMask[y0 * maskWidth + x0] ?? 0;
        const m10 = confidenceMask[y0 * maskWidth + x1] ?? 0;
        const m01 = confidenceMask[y1 * maskWidth + x0] ?? 0;
        const m11 = confidenceMask[y1 * maskWidth + x1] ?? 0;

        const m0 = m00 + (m10 - m00) * fx;
        const m1 = m01 + (m11 - m01) * fx;
        const conf = m0 + (m1 - m0) * fy;

        const t = Math.min(1, Math.max(0, (conf - low) / (high - low)));
        const smoothAlpha = t * t * (3 - 2 * t);
        const idx = (y * width + x) * 4;
        pixels[idx + 3] = Math.round(smoothAlpha * 255);
      }
    }

    ctx.putImageData(imgData, 0, 0);

    return await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (blob) => {
          if (blob) {
            resolve(blob);
          } else {
            reject(new Error('Failed to encode segmented foreground PNG.'));
          }
        },
        'image/png',
        1,
      );
    });
  } finally {
    bitmap.close();
  }
}
