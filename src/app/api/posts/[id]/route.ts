import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    if (!id) {
      return NextResponse.json({ error: 'Post ID is required' }, { status: 400 });
    }

    try {
      let post = await prisma.post.findUnique({
        where: { id },
        include: {
          poster: {
            select: {
              id: true,
              name: true,
              phone: true,
              role: true,
              posterRole: true,
              avatarUrl: true,
              isStudentVerified: true,
              isPhoneVerified: true,
              rating: true,
              dealsCompleted: true,
            },
          },
        },
      });

      // Flexible fallback between '1' and 'post_1'
      if (!post) {
        const altId = id.startsWith('post_') ? id.replace('post_', '') : `post_${id}`;
        post = await prisma.post.findUnique({
          where: { id: altId },
          include: {
            poster: {
              select: {
                id: true,
                name: true,
                phone: true,
                role: true,
                posterRole: true,
                avatarUrl: true,
                isStudentVerified: true,
                isPhoneVerified: true,
                rating: true,
                dealsCompleted: true,
              },
            },
          },
        });
      }

      if (!post) {
        return NextResponse.json({ error: 'Post not found' }, { status: 404 });
      }

      return NextResponse.json({ success: true, post });
    } catch (dbErr) {
      return NextResponse.json({ error: 'Database record not found' }, { status: 404 });
    }
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
