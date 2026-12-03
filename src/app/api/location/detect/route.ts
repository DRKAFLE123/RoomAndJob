import { NextRequest, NextResponse } from 'next/server';
import { mapIsoToSupportedCountry } from '@/lib/geoUtils';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const isoHeader =
    req.headers.get('x-vercel-ip-country') ||
    req.headers.get('cf-ipcountry') ||
    req.headers.get('x-country-code') ||
    null;

  const detectedCountry = mapIsoToSupportedCountry(isoHeader);

  return NextResponse.json({
    iso: isoHeader ? isoHeader.trim().toUpperCase() : null,
    country: detectedCountry,
  });
}
