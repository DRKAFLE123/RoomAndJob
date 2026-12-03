import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { UPGRADE_PACKAGES, INITIAL_UPGRADE_REQUESTS } from '@/data/packages';
import { UpgradeRequest, PackageTier } from '@/types';

// In-memory fallback cache for offline/mock scenarios
let cachedRequests: UpgradeRequest[] = [...INITIAL_UPGRADE_REQUESTS];

// GET: Retrieve upgrade packages and upgrade requests (scoped to current user unless ADMIN)
export async function GET(req: NextRequest) {
  try {
    const session = await getSession();
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('userId');
    const status = searchParams.get('status');

    let requests = cachedRequests;

    if (session?.role !== 'ADMIN') {
      const targetUserId = session?.userId || userId;
      if (targetUserId) {
        requests = requests.filter(
          (r) => r.userId === targetUserId || r.userPhone === session?.phone || r.userPhone === userId
        );
      } else {
        requests = [];
      }
    } else if (userId) {
      requests = requests.filter((r) => r.userId === userId || r.userPhone === userId);
    }

    if (status && (status === 'PENDING' || status === 'APPROVED' || status === 'REJECTED')) {
      requests = requests.filter((r) => r.status === status);
    }

    return NextResponse.json({
      success: true,
      packages: UPGRADE_PACKAGES,
      requests,
    });
  } catch (error: any) {
    console.error('[Get Upgrades Error]', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}

// POST: Submit a new upgrade request (Authenticated user flow)
export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Please log in to submit an upgrade request.' }, { status: 401 });
    }

    const body = await req.json();
    const {
      requestedPackage,
      billingCycle = 'monthly',
      paymentMethod,
      paymentReference,
      remarks,
      userName,
      userPhone,
      userRole,
    } = body;

    if (!requestedPackage || !['PRO', 'BUSINESS', 'VERIFIED_YEARLY'].includes(requestedPackage)) {
      return NextResponse.json(
        { error: 'Please choose a valid upgrade package (PRO, BUSINESS, or VERIFIED_YEARLY).' },
        { status: 400 }
      );
    }

    const pkg = UPGRADE_PACKAGES.find((p) => p.id === requestedPackage);
    if (!pkg) {
      return NextResponse.json({ error: 'Package not found.' }, { status: 404 });
    }

    const normalizedCycle: 'monthly' | 'annual' =
      requestedPackage === 'VERIFIED_YEARLY' || billingCycle === 'annual' ? 'annual' : 'monthly';
    const effectiveAmount =
      normalizedCycle === 'annual' ? (pkg.annualPrice ?? pkg.price) : pkg.price;

    const effectiveUserId = session.userId;
    const effectivePhone = session.phone || userPhone || '';
    const effectiveName = session.name || userName || 'Valued Poster';
    const effectiveRole = (session as any)?.posterRole || userRole || 'person';
    const currentPlan = (session.plan as PackageTier) || 'FREE';

    // Persist to PostgreSQL UpgradeRequest table so Super Admin sees it in /super-admin
    let dbRequestId: string | undefined;
    try {
      const targetPlanEnum = requestedPackage === 'BUSINESS' ? 'BUSINESS' : 'PRO';
      const existingDbPending = await prisma.upgradeRequest.findFirst({
        where: { userId: effectiveUserId, status: 'PENDING' },
      });
      if (existingDbPending) {
        return NextResponse.json(
          {
            error: `You already have an upgrade request (${existingDbPending.toPlan}) pending admin approval.`,
            existingRequest: existingDbPending,
          },
          { status: 400 }
        );
      }

      const created = await prisma.upgradeRequest.create({
        data: {
          userId: effectiveUserId,
          fromPlan: (currentPlan === 'BUSINESS' || currentPlan === 'PRO' ? currentPlan : 'FREE') as any,
          toPlan: targetPlanEnum as any,
          status: 'PENDING',
          paymentRef: paymentReference
            ? `${paymentMethod || 'eSewa'} (${normalizedCycle}, NPR ${effectiveAmount}): ${String(paymentReference).trim()}`
            : `${paymentMethod || 'Direct'} (${normalizedCycle}, NPR ${effectiveAmount})`,
          adminNote: remarks
            ? `${requestedPackage === 'VERIFIED_YEARLY' ? '[Verified Yearly] ' : `[${normalizedCycle.toUpperCase()} NPR ${effectiveAmount}] `}${String(remarks).trim()}`
            : `[${normalizedCycle.toUpperCase()} NPR ${effectiveAmount}]`,
        },
      });
      dbRequestId = created.id;
    } catch (dbErr) {
      console.warn('[Upgrade DB Create Warning]', dbErr);
    }

    const existingPending = cachedRequests.find(
      (r) => (r.userId === effectiveUserId || (effectivePhone && r.userPhone === effectivePhone)) && r.status === 'PENDING'
    );

    if (existingPending && !dbRequestId) {
      return NextResponse.json(
        {
          error: `You already have an upgrade request for ${existingPending.requestedPackage} pending admin approval.`,
          existingRequest: existingPending,
        },
        { status: 400 }
      );
    }

    const newRequest: UpgradeRequest = {
      id: dbRequestId || `req_${Date.now()}`,
      userId: effectiveUserId,
      userName: effectiveName,
      userPhone: effectivePhone,
      userRole: effectiveRole,
      currentPlan,
      requestedPackage,
      billingCycle: normalizedCycle,
      amount: effectiveAmount,
      paymentMethod: paymentMethod || 'eSewa',
      paymentReference: paymentReference ? String(paymentReference).trim() : undefined,
      remarks: remarks ? String(remarks).trim() : undefined,
      status: 'PENDING',
      createdAt: 'Just now',
    };

    cachedRequests = [newRequest, ...cachedRequests];

    return NextResponse.json({
      success: true,
      message: `Your upgrade request to ${pkg.name} (NPR ${effectiveAmount.toLocaleString()}/${normalizedCycle === 'annual' ? 'year' : 'month'}) has been submitted. The RoomAndJob admin team will verify and activate your perks promptly.`,
      request: newRequest,
    });
  } catch (error: any) {
    console.error('[Submit Upgrade Request Error]', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}

// PATCH: Admin Accept or Reject Upgrade Request
export async function PATCH(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session || session.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized: Super Admin role required.' }, { status: 401 });
    }

    const body = await req.json();
    const { requestId, action, adminNote } = body;

    if (!requestId || !action || (action !== 'ACCEPT' && action !== 'REJECT')) {
      return NextResponse.json(
        { error: 'Valid requestId and action ("ACCEPT" or "REJECT") are required.' },
        { status: 400 }
      );
    }

    const requestIndex = cachedRequests.findIndex((r) => r.id === requestId);
    if (requestIndex === -1) {
      return NextResponse.json({ error: 'Upgrade request not found.' }, { status: 404 });
    }

    const targetRequest = cachedRequests[requestIndex];

    if (action === 'ACCEPT') {
      const updatedRequest: UpgradeRequest = {
        ...targetRequest,
        status: 'APPROVED',
        reviewedAt: 'Just now',
        reviewedBy: 'Administrator',
        adminNote: adminNote || 'Payment & credentials accepted.',
      };

      cachedRequests[requestIndex] = updatedRequest;

      try {
        if (targetRequest.userId && !targetRequest.userId.startsWith('guest_')) {
          const isVerifiedBadgeTarget = targetRequest.requestedPackage === 'BUSINESS' || targetRequest.requestedPackage === 'VERIFIED_YEARLY';
          await prisma.user.update({
            where: { id: targetRequest.userId },
            data: {
              ...(targetRequest.requestedPackage !== 'VERIFIED_YEARLY'
                ? { plan: targetRequest.requestedPackage as any }
                : {}),
              ...(isVerifiedBadgeTarget ? { isPhoneVerified: true } : {}),
            },
          });
        }
      } catch (dbErr) {
        console.warn('[DB User Update skipped]', dbErr);
      }

      const isVerifiedAwarded = targetRequest.requestedPackage === 'BUSINESS' || targetRequest.requestedPackage === 'VERIFIED_YEARLY';

      return NextResponse.json({
        success: true,
        message: targetRequest.requestedPackage === 'VERIFIED_YEARLY'
          ? `Verification approved! User ${targetRequest.userName} is now awarded the Official Annual Verified Badge (Rs. 999/yr)!`
          : `Upgrade request approved! User ${targetRequest.userName} is now upgraded to ${targetRequest.requestedPackage}${targetRequest.requestedPackage === 'BUSINESS' ? ' with Official Verification Badge active!' : '.'}`,
        request: updatedRequest,
        awardedVerificationBadge: isVerifiedAwarded,
      });
    } else {
      const updatedRequest: UpgradeRequest = {
        ...targetRequest,
        status: 'REJECTED',
        reviewedAt: 'Just now',
        reviewedBy: 'Administrator',
        adminNote: adminNote || 'Unable to verify payment reference or documentation.',
      };

      cachedRequests[requestIndex] = updatedRequest;

      return NextResponse.json({
        success: true,
        message: `Upgrade request rejected for ${targetRequest.userName}.`,
        request: updatedRequest,
      });
    }
  } catch (error: any) {
    console.error('[Admin Upgrade Action Error]', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
