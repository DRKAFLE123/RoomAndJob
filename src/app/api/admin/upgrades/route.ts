import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';

export async function GET() {
  try {
    const session = await getSession();
    if (!session || session.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    let requests: any[] = [];
    try {
      requests = await (prisma as any).upgradeRequest.findMany({
        orderBy: { createdAt: 'desc' },
        take: 100,
        include: {
          user: {
            select: { id: true, phone: true, name: true, plan: true, role: true },
          },
        },
      });
    } catch {
      // Table may not exist yet
    }

    return NextResponse.json({ requests });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session || session.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { requestId, action, adminNote } = await req.json();

    if (!requestId || !action) {
      return NextResponse.json({ error: 'requestId and action are required' }, { status: 400 });
    }

    if (!['APPROVE', 'REJECT'].includes(action)) {
      return NextResponse.json({ error: 'action must be APPROVE or REJECT' }, { status: 400 });
    }

    let upgraded: any;
    try {
      const upgradeReq: any = await (prisma as any).upgradeRequest.findUnique({ where: { id: requestId }, include: { user: true } });

      if (!upgradeReq) {
        return NextResponse.json({ error: 'Upgrade request not found' }, { status: 404 });
      }

      await (prisma as any).upgradeRequest.update({
        where: { id: requestId },
        data: {
          status: action === 'APPROVE' ? 'APPROVED' : 'REJECTED',
          adminNote: adminNote || null,
        },
      });

      if (action === 'APPROVE') {
        await prisma.user.update({
          where: { id: upgradeReq.userId },
          data: { plan: upgradeReq.toPlan },
        });
      }

      upgraded = { requestId, action, adminNote };
    } catch (err: any) {
      return NextResponse.json({ error: err.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, ...upgraded });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
