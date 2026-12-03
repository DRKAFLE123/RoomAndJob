import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';

const DEFAULT_PLANS = [
  {
    id: 'FREE',
    displayName: 'Free Tier',
    postLimit: 3,
    commissionCapPct: 15,
    priceNPR: 0,
    features: ['3 posts per month', 'Standard listing', 'Standard visibility'],
    isActive: true,
  },
  {
    id: 'PRO',
    displayName: 'Pro (Rs. 100/mo • Rs. 1,000/yr)',
    postLimit: 15,
    commissionCapPct: 25,
    priceNPR: 100,
    features: ['15 active listings', '2× Boosted visibility', 'Annual: Rs. 1,000/yr', 'Up to 25% commission cap'],
    isActive: true,
  },
  {
    id: 'BUSINESS',
    displayName: 'Premium (Rs. 200/mo • Rs. 2,000/yr)',
    postLimit: 100,
    commissionCapPct: 30,
    priceNPR: 200,
    features: ['100 active listings', 'Verified Shield Badge (✓)', 'Annual: Rs. 2,000/yr', 'Top #1 placement', 'Up to 30% commission cap'],
    isActive: true,
  },
];

export async function GET() {
  try {
    let plans: any[] = [];
    try {
      plans = await (prisma as any).planConfig.findMany({ orderBy: { priceNPR: 'asc' } });
    } catch {
      // Table may not exist yet — return defaults
    }
    return NextResponse.json({ plans: plans.length > 0 ? plans : DEFAULT_PLANS });
  } catch (error: any) {
    return NextResponse.json({ plans: DEFAULT_PLANS });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session || session.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { planId, postLimit, commissionCapPct, priceNPR, features, displayName } = body;

    if (!planId) {
      return NextResponse.json({ error: 'planId is required' }, { status: 400 });
    }

    const defaults = DEFAULT_PLANS.find((p) => p.id === planId) || DEFAULT_PLANS[0];
    const data: any = {
      displayName: displayName ?? defaults.displayName,
      postLimit: postLimit ?? defaults.postLimit,
      commissionCapPct: commissionCapPct ?? defaults.commissionCapPct,
      priceNPR: priceNPR ?? defaults.priceNPR,
      features: features ?? defaults.features,
      isActive: true,
    };

    let updated: any;
    try {
      updated = await (prisma as any).planConfig.upsert({
        where: { id: planId },
        update: data,
        create: { id: planId, ...data },
      });
    } catch {
      updated = { id: planId, ...data };
    }

    return NextResponse.json({ success: true, plan: updated });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
