export const ALLOWED_STUDIO_SIZE = 800;

interface ForegroundBounds {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
  centerX: number;
  width: number;
  height: number;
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
    const scaleByWidth = (size * 0.84) / bounds.width;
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

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(bitmap, destX, destY, drawWidth, drawHeight);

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
