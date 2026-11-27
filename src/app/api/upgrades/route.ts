import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { UPGRADE_PACKAGES, INITIAL_UPGRADE_REQUESTS } from '@/data/packages';
import { UpgradeRequest, PackageTier } from '@/types';

// In-memory fallback cache for development/mock runs
let cachedRequests: UpgradeRequest[] = [...INITIAL_UPGRADE_REQUESTS];

// GET: Retrieve upgrade packages and upgrade requests
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('userId');
    const status = searchParams.get('status');

    let requests = cachedRequests;

    if (userId) {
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

// POST: Submit a new upgrade request (User flow)
export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    const body = await req.json();

    const {
      requestedPackage,
      paymentMethod,
      paymentReference,
      remarks,
      userName,
      userPhone,
      userRole,
    } = body;

    if (!requestedPackage || (requestedPackage !== 'PRO' && requestedPackage !== 'BUSINESS' && requestedPackage !== 'VERIFIED_YEARLY')) {
      return NextResponse.json(
        { error: 'Please choose a valid upgrade package (PRO, BUSINESS, or VERIFIED_YEARLY).' },
        { status: 400 }
      );
    }

    const pkg = UPGRADE_PACKAGES.find((p) => p.id === requestedPackage);
    if (!pkg) {
      return NextResponse.json({ error: 'Package not found.' }, { status: 404 });
    }

    const effectiveUserId = session?.userId || body.userId || `guest_${Date.now()}`;
    const effectivePhone = session?.phone || userPhone || '+9779800000000';
    const effectiveName = session?.name || userName || 'Valued Poster';
    const effectiveRole = (session as any)?.posterRole || userRole || 'person';
    const currentPlan = (session?.plan as PackageTier) || body.currentPlan || 'FREE';

    // Check if user already has an active pending request
    const existingPending = cachedRequests.find(
      (r) => (r.userId === effectiveUserId || r.userPhone === effectivePhone) && r.status === 'PENDING'
    );

    if (existingPending) {
      return NextResponse.json(
        {
          error: `You already have an upgrade request for ${existingPending.requestedPackage} pending admin approval.`,
          existingRequest: existingPending,
        },
        { status: 400 }
      );
    }

    const newRequest: UpgradeRequest = {
      id: `req_${Date.now()}`,
      userId: effectiveUserId,
      userName: effectiveName,
      userPhone: effectivePhone,
      userRole: effectiveRole,
      currentPlan,
      requestedPackage,
      amount: pkg.price,
      paymentMethod: paymentMethod || 'eSewa',
      paymentReference: paymentReference ? paymentReference.trim() : undefined,
      remarks: remarks ? remarks.trim() : undefined,
      status: 'PENDING',
      createdAt: 'Just now',
    };

    cachedRequests = [newRequest, ...cachedRequests];

    return NextResponse.json({
      success: true,
      message: `Your upgrade request to ${pkg.name} (NPR ${pkg.price.toLocaleString()}) has been submitted. The RoomAndJob admin team will verify and activate your perks promptly.`,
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
    const body = await req.json();
    const { requestId, action, adminNote } = body; // action: 'ACCEPT' | 'REJECT'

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

      // If database is active, update User record
      try {
        if (targetRequest.userId && !targetRequest.userId.startsWith('guest_')) {
          const isVerifiedBadgeTarget = targetRequest.requestedPackage === 'BUSINESS' || targetRequest.requestedPackage === 'VERIFIED_YEARLY';
          await prisma.user.update({
            where: { id: targetRequest.userId },
            data: {
              ...(targetRequest.requestedPackage !== 'VERIFIED_YEARLY'
                ? { plan: targetRequest.requestedPackage as any }
                : {}),
              // If BUSINESS or VERIFIED_YEARLY, grant verification status!
              ...(isVerifiedBadgeTarget
                ? { isPhoneVerified: true }
                : {}),
            },
          });
        }
      } catch (dbErr) {
        console.warn('[DB User Update skipped in mock/offline mode]', dbErr);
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
