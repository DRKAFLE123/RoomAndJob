import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';

const DEFAULT_SETTINGS = {
  id: 'singleton',
  siteName: 'RoomAndJob',
  tagline: 'Post and Earn',
  logoUrl: null,
  primaryColor: '#073B70',
  accentColor: '#FF8500',
  headerLinks: [],
  footerText: '© 2026 RoomAndJob. All rights reserved.',
  contactEmail: 'digitalnomadsnpl@gmail.com',
  supportPhone: '+977-980-0000000',
};

export async function GET() {
  try {
    let settings: any = null;
    try {
      settings = await (prisma as any).siteSettings.findUnique({ where: { id: 'singleton' } });
    } catch {
      // Table may not exist yet
    }
    return NextResponse.json({ settings: settings || DEFAULT_SETTINGS });
  } catch (error: any) {
    return NextResponse.json({ settings: DEFAULT_SETTINGS });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session || session.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const allowedFields = ['siteName', 'tagline', 'logoUrl', 'primaryColor', 'accentColor', 'headerLinks', 'footerText', 'contactEmail', 'supportPhone'];
    const data: any = {};
    for (const key of allowedFields) {
      if (key in body) data[key] = body[key];
    }

    let updated: any;
    try {
      updated = await (prisma as any).siteSettings.upsert({
        where: { id: 'singleton' },
        update: data,
        create: { ...DEFAULT_SETTINGS, ...data },
      });
    } catch {
      updated = { ...DEFAULT_SETTINGS, ...data };
    }

    return NextResponse.json({ success: true, settings: updated });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
