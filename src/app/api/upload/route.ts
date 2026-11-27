import { NextRequest, NextResponse } from 'next/server';
import { uploadToCloudinary, ALLOWED_FOLDERS, AllowedFolder } from '@/lib/cloudinary';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// Maximum allowed image size: 10MB in base64 (~13.3MB base64 string length)
const MAX_BASE64_LENGTH = 14 * 1024 * 1024;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { image, folder } = body;

    // 1. Validate presence of image payload
    if (!image || typeof image !== 'string') {
      return NextResponse.json(
        { error: 'Image data is required.' },
        { status: 400 }
      );
    }

    // 2. Enforce size limit (prevents denial-of-service / memory exhaustion)
    if (image.length > MAX_BASE64_LENGTH) {
      return NextResponse.json(
        { error: 'Image size exceeds the maximum limit of 10MB. Please select a smaller photo.' },
        { status: 413 }
      );
    }

    // 3. Strict Image Type Validation (only allow legitimate image MIME types)
    const isAllowedDataUri = /^data:image\/(jpeg|jpg|png|webp|gif|svg\+xml);base64,/i.test(image);
    const isAllowedHttpUrl = /^https?:\/\//i.test(image);

    if (!isAllowedDataUri && !isAllowedHttpUrl) {
      return NextResponse.json(
        { error: 'Invalid file format. Only JPG, PNG, WebP, and GIF images are permitted.' },
        { status: 415 }
      );
    }

    // 4. Folder Whitelisting (prevents arbitrary folder or path pollution)
    const safeFolder: AllowedFolder = ALLOWED_FOLDERS.includes(folder as AllowedFolder)
      ? (folder as AllowedFolder)
      : 'roomandjob_listings';

    // 5. Upload via Cloudinary
    const uploadResult = await uploadToCloudinary(image, safeFolder);

    return NextResponse.json({
      success: true,
      url: uploadResult.url,
      publicId: uploadResult.publicId,
      format: uploadResult.format,
    });
  } catch (error: any) {
    console.error('Secure Cloudinary upload error:', error);
    return NextResponse.json(
      { error: error?.message || 'Failed to securely upload image' },
      { status: 500 }
    );
  }
}
