import { v2 as cloudinary } from 'cloudinary';

const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
const apiKey = process.env.CLOUDINARY_API_KEY;
const apiSecret = process.env.CLOUDINARY_API_SECRET;

// Ensure Cloudinary is strictly initialized with environment variables
if (cloudName && apiKey && apiSecret) {
  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
    secure: true,
  });
}

export interface CloudinaryUploadResult {
  url: string;
  publicId: string;
  width?: number;
  height?: number;
  format?: string;
}

// Whitelist of allowed upload folders to prevent arbitrary path pollution
export const ALLOWED_FOLDERS = [
  'roomandjob_listings',
  'roomandjob_jobs',
  'roomandjob_profiles',
  'roomandjob_partners',
] as const;

export type AllowedFolder = typeof ALLOWED_FOLDERS[number];

/**
 * Upload an image (base64 or remote URL) to Cloudinary securely
 */
export async function uploadToCloudinary(
  fileOrBase64: string,
  folder: AllowedFolder = 'roomandjob_listings'
): Promise<CloudinaryUploadResult> {
  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error('Cloudinary environment credentials (CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET) are missing in .env');
  }

  // Validate allowed folder
  const safeFolder = ALLOWED_FOLDERS.includes(folder) ? folder : 'roomandjob_listings';

  const result = await cloudinary.uploader.upload(fileOrBase64, {
    folder: safeFolder,
    resource_type: 'image', // Strictly restrict to image uploads
    transformation: [
      { width: 1400, crop: 'limit' }, // Prevents oversized raw files
      { quality: 'auto:good', fetch_format: 'auto' }, // Modern WebP / AVIF auto-compression
    ],
  });

  return {
    url: result.secure_url,
    publicId: result.public_id,
    width: result.width,
    height: result.height,
    format: result.format,
  };
}

export default cloudinary;
