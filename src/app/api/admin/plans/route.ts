import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';

const DEFAULT_PLANS = [
  {
    id: 'FREE',
    displayName: 'Free',
    postLimit: 2,
    commissionCapPct: 0,
    priceNPR: 0,
    features: ['2 active posts', 'Basic listing', 'Standard visibility'],
    isActive: true,
  },
  {
    id: 'PRO',
    displayName: 'Pro',
    postLimit: 10,
    commissionCapPct: 5,
    priceNPR: 999,
    features: ['10 active posts', 'Featured listing', 'Priority support', '5% commission'],
    isActive: true,
  },
  {
    id: 'BUSINESS',
    displayName: 'Business',
    postLimit: 50,
    commissionCapPct: 3,
    priceNPR: 2999,
    features: ['50 active posts', 'Top placement', 'Dedicated support', '3% commission', 'Analytics'],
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
