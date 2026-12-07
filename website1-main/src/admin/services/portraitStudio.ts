import { ALLOWED_STUDIO_SIZE, composeStudioBackdropAndPerson } from './portraitStudioHelpers';

export interface StudioProcessOptions {
  /** Progress status callback for admin UI feedback */
  onStatus?: (message: string) => void;
}

const MAX_INFERENCE_DIMENSION = 1400;

/**
 * Resize large camera photos cleanly (preserving EXIF orientation) so AI segmentation
 * stays fast and memory-safe in the browser while preserving 2x detail for 800x800 output.
 */
async function prepareSourceBlob(source: Blob): Promise<Blob> {
  const bitmap = await createImageBitmap(source);
  try {
    const { width, height } = bitmap;
    const scale = Math.min(1, MAX_INFERENCE_DIMENSION / Math.max(width, height));
    const targetWidth = Math.max(1, Math.round(width * scale));
    const targetHeight = Math.max(1, Math.round(height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetWidth;
    canvas.height = targetHeight;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not initialize canvas context for portrait preparation.');
    }

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(bitmap, 0, 0, targetWidth, targetHeight);

    return await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (blob) => {
          if (blob) {
            resolve(blob);
          } else {
            reject(new Error('Failed to encode prepared portrait image.'));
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

/**
 * Remove the original background of an uploaded member portrait client-side,
 * center and frame the bust cleanly, and composite onto the LIA Midnight Sapphire
 * radial studio backdrop (800x800 JPG) matching the standardized club roster.
 */
export async function createStudioPortraitFile(
  source: File | Blob,
  fileName = 'member-portrait.jpg',
  options?: StudioProcessOptions,
): Promise<File> {
  const onStatus = options?.onStatus;
  onStatus?.('Preparing portrait image...');
  const preparedBlob = await prepareSourceBlob(source);

  onStatus?.('Loading AI studio segmentation model...');
  const { removeBackground } = await import('@imgly/background-removal');

  const foregroundBlob = await removeBackground(preparedBlob, {
    model: 'isnet_quint8',
    device: 'cpu',
    output: {
      format: 'image/png',
      quality: 1,
    },
    progress: (key, current, total) => {
      if (total > 0 && key.startsWith('fetch:')) {
        const pct = Math.min(99, Math.round((current / total) * 100));
        onStatus?.(`Downloading studio model (${pct}%)...`);
      } else if (key.startsWith('compute:')) {
        onStatus?.('Removing original background...');
      }
    },
  });

  onStatus?.('Applying Midnight Sapphire studio backdrop...');
  const studioBlob = await composeStudioBackdropAndPerson(foregroundBlob, ALLOWED_STUDIO_SIZE);

  const safeBaseName = fileName
    .replace(/\.[^.]+$/, '')
    .replace(/[^a-zA-Z0-9-_]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'member';

  return new File([studioBlob], `${safeBaseName}-studio.jpg`, {
    type: 'image/jpeg',
    lastModified: Date.now(),
  });
}

/**
 * Fetch an existing image URL (same-origin `/assets/...` or CORS-enabled Supabase URL)
 * and convert it into a Midnight Sapphire studio portrait File ready for upload.
 */
export async function processExistingUrlToStudioFile(
  imageUrl: string,
  memberName = 'member',
  options?: StudioProcessOptions,
): Promise<File> {
  options?.onStatus?.('Loading existing photo...');
  const response = await fetch(imageUrl, { mode: 'cors' });
  if (!response.ok) {
    throw new Error(`Could not fetch photo (HTTP ${response.status}). Please re-upload the file directly.`);
  }

  const sourceBlob = await response.blob();
  return createStudioPortraitFile(sourceBlob, `${memberName}.jpg`, options);
}
