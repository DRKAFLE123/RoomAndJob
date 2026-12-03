/**
 * Client-side mobile photo normalization and responsive CDN thumbnail helpers.
 * Automatically handles EXIF orientation, oversized camera shots, Cloudinary resizing,
 * and portrait/panorama framing inside equal-sized marketplace cards.
 */

export type PhotoFrameMode = 'cover' | 'contain';

const AVATAR_GRADIENTS = [
  'bg-gradient-to-br from-[#1877F2] to-[#073B70]',
  'bg-gradient-to-br from-[#10B981] to-[#047857]',
  'bg-gradient-to-br from-[#F97316] to-[#C2410C]',
  'bg-gradient-to-br from-[#6366F1] to-[#4338CA]',
  'bg-gradient-to-br from-[#0EA5E9] to-[#0369A1]',
  'bg-gradient-to-br from-[#EC4899] to-[#BE185D]',
  'bg-gradient-to-br from-[#14B8A6] to-[#0F766E]',
];

/**
 * Deterministic colored gradient circle class for poster avatars without a custom photo.
 */
export function getAvatarGradientClass(name: string): string {
  const clean = (name || 'U').trim();
  let hash = 0;
  for (let i = 0; i < clean.length; i++) {
    hash = (hash * 31 + clean.charCodeAt(i)) >>> 0;
  }
  return AVATAR_GRADIENTS[hash % AVATAR_GRADIENTS.length];
}

/**
 * Classifies how a photo should sit inside an equal-sized 4:3 / 16:10 marketplace frame.
 * Vertical mobile-clicked shots (9:16, 3:4, 4:5) and wide panoramas use 'contain' over an
 * ambient blurred fill so floors, ceilings, and corners are never cropped away.
 */
export function getPhotoFrameMode(ratio: number | null | undefined): PhotoFrameMode {
  if (!ratio || !Number.isFinite(ratio)) return 'cover';
  if (ratio < 0.92 || ratio > 2.15) return 'contain';
  return 'cover';
}

/**
 * Injects responsive width, format, and quality parameters into Cloudinary URLs
 * so feed cards and horizontal slider swipers decode lightweight images fast.
 */
export function getOptimizedImageUrl(src: string, width: number = 900): string {
  if (!src || typeof src !== 'string') return src;
  if (src.startsWith('data:') || src.startsWith('blob:')) return src;

  if (src.includes('res.cloudinary.com') && src.includes('/image/upload/')) {
    const marker = '/image/upload/';
    const idx = src.indexOf(marker);
    if (idx !== -1) {
      const prefix = src.slice(0, idx + marker.length);
      const rest = src.slice(idx + marker.length);
      // Avoid double-inserting if explicit transform already exists
      if (/^(f_|q_|w_|c_)/.test(rest)) return src;
      return `${prefix}f_auto,q_auto,c_limit,w_${width}/${rest}`;
    }
  }

  return src;
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(reader.error || new Error('Failed to read image file'));
    reader.readAsDataURL(file);
  });
}

/**
 * Normalizes EXIF rotation and downscales large mobile-clicked photos before upload & draft save.
 */
export async function optimizeMobileImageFile(
  file: File,
  maxDimension: number = 1400,
  quality: number = 0.84
): Promise<string> {
  if (typeof window === 'undefined' || !file.type.startsWith('image/')) {
    return readFileAsDataUrl(file);
  }

  // Preserve animated GIFs directly
  if (file.type === 'image/gif' || file.type === 'image/svg+xml') {
    return readFileAsDataUrl(file);
  }

  try {
    let sourceWidth = 0;
    let sourceHeight = 0;
    let bitmap: ImageBitmap | null = null;
    let htmlImg: HTMLImageElement | null = null;

    if (typeof createImageBitmap === 'function') {
      try {
        bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
        sourceWidth = bitmap.width;
        sourceHeight = bitmap.height;
      } catch {
        bitmap = null;
      }
    }

    if (!bitmap) {
      const rawDataUrl = await readFileAsDataUrl(file);
      htmlImg = await new Promise<HTMLImageElement>((resolve, reject) => {
        const img = new window.Image();
        img.onload = () => resolve(img);
        img.onerror = (err) => reject(err);
        img.src = rawDataUrl;
      });
      sourceWidth = htmlImg.naturalWidth;
      sourceHeight = htmlImg.naturalHeight;
    }

    if (!sourceWidth || !sourceHeight) {
      bitmap?.close();
      return readFileAsDataUrl(file);
    }

    const scale = Math.min(1, maxDimension / Math.max(sourceWidth, sourceHeight));
    const targetWidth = Math.max(1, Math.round(sourceWidth * scale));
    const targetHeight = Math.max(1, Math.round(sourceHeight * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetWidth;
    canvas.height = targetHeight;
    const ctx = canvas.getContext('2d');

    if (!ctx) {
      bitmap?.close();
      return readFileAsDataUrl(file);
    }

    if (bitmap) {
      ctx.drawImage(bitmap, 0, 0, targetWidth, targetHeight);
      bitmap.close();
    } else if (htmlImg) {
      ctx.drawImage(htmlImg, 0, 0, targetWidth, targetHeight);
    }

    const optimized = canvas.toDataURL('image/jpeg', quality);
    return optimized && optimized.length > 32 ? optimized : readFileAsDataUrl(file);
  } catch {
    return readFileAsDataUrl(file);
  }
}
