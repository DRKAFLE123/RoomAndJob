import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';

export const dynamic = 'force-dynamic';

const POSTER_SELECT = {
  id: true,
  name: true,
  phone: true,
  role: true,
  posterRole: true,
  plan: true,
  avatarUrl: true,
  bio: true,
  coverUrl: true,
  isStudentVerified: true,
  isPhoneVerified: true,
  rating: true,
  dealsCompleted: true,
};

const LEGACY_POSTER_SELECT = {
  id: true,
  name: true,
  phone: true,
  role: true,
  posterRole: true,
  plan: true,
  avatarUrl: true,
  isStudentVerified: true,
  isPhoneVerified: true,
  rating: true,
  dealsCompleted: true,
};

async function findPostByIdOrAlt(id: string) {
  const findWithSelect = async (selectObj: any) => {
    let post = await (prisma.post as any).findUnique({
      where: { id },
      include: { poster: { select: selectObj } },
    });
    if (!post) {
      const altId = id.startsWith('post_') ? id.replace(/^post_/, '') : `post_${id}`;
      post = await (prisma.post as any).findUnique({
        where: { id: altId },
        include: { poster: { select: selectObj } },
      });
    }
    return post;
  };

  try {
    return await findWithSelect(POSTER_SELECT);
  } catch {
    return await findWithSelect(LEGACY_POSTER_SELECT);
  }
}

function isPostOwnerOrAdmin(
  session: { userId: string; phone?: string; role?: string } | null,
  post: { posterId: string; poster?: { phone?: string | null } | null }
): boolean {
  if (!session) return false;
  if (session.role === 'ADMIN') return true;
  if (post.posterId === session.userId) return true;
  if (post.poster?.phone && session.phone && post.poster.phone === session.phone) return true;
  return false;
}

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
      const post = await findPostByIdOrAlt(id);

      if (!post) {
        return NextResponse.json({ error: 'Post not found' }, { status: 404 });
      }

      let enrichedPost = post;
      try {
        const posterId = post.poster?.id || post.posterId;
        const session = await getSession().catch(() => null);
        if (posterId && (prisma as any).follow) {
          const [followersCount, isFollowingRow, followsYouRow] = await Promise.all([
            (prisma as any).follow.count({ where: { followingId: posterId } }),
            session?.userId
              ? (prisma as any).follow.findUnique({
                  where: {
                    followerId_followingId: {
                      followerId: session.userId,
                      followingId: posterId,
                    },
                  },
                })
              : Promise.resolve(null),
            session?.userId
              ? (prisma as any).follow.findUnique({
                  where: {
                    followerId_followingId: {
                      followerId: posterId,
                      followingId: session.userId,
                    },
                  },
                })
              : Promise.resolve(null),
          ]);
          enrichedPost = {
            ...post,
            posterFollowersCount: followersCount ?? 0,
            isFollowingPoster: Boolean(isFollowingRow),
            isFollowedByPoster: Boolean(followsYouRow),
          };
        }
      } catch {}

      return NextResponse.json({ success: true, post: enrichedPost });
    } catch (dbErr) {
      return NextResponse.json({ error: 'Database record not found' }, { status: 404 });
    }
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}

// PATCH: Owner or Admin can unlist (PAUSED), re-list (ACTIVE), or mark TAKEN
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Please log in to manage this post.' }, { status: 401 });
    }

    const { id } = await params;
    if (!id) {
      return NextResponse.json({ error: 'Post ID is required' }, { status: 400 });
    }

    const existing = await findPostByIdOrAlt(id);
    if (!existing) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }

    if (!isPostOwnerOrAdmin(session, existing)) {
      return NextResponse.json({ error: 'Forbidden: Only the post owner or Admin can modify this post.' }, { status: 403 });
    }

    const body = await req.json();
    const { status } = body;

    const ownerAllowedStatuses = ['ACTIVE', 'PAUSED', 'TAKEN'];
    const adminAllowedStatuses = ['ACTIVE', 'PAUSED', 'TAKEN', 'EXPIRED', 'UNDER_REVIEW'];
    const allowed = session.role === 'ADMIN' ? adminAllowedStatuses : ownerAllowedStatuses;

    if (!status || !allowed.includes(status)) {
      return NextResponse.json(
        { error: `Invalid status. Allowed: ${allowed.join(', ')}` },
        { status: 400 }
      );
    }

    if (existing.status === 'UNDER_REVIEW' && session.role !== 'ADMIN' && status === 'ACTIVE') {
      return NextResponse.json(
        { error: 'This post is under admin review and cannot be re-listed directly.' },
        { status: 403 }
      );
    }

    const updated = await prisma.post.update({
      where: { id: existing.id },
      data: { status },
      include: { poster: { select: POSTER_SELECT } },
    });

    return NextResponse.json({
      success: true,
      post: updated,
      message:
        status === 'PAUSED'
          ? 'Post unlisted and hidden from the live feed.'
          : status === 'TAKEN'
          ? 'Post marked as Taken / Closed.'
          : 'Post is now live on the feed.',
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to update post' }, { status: 500 });
  }
}

// DELETE: Owner or Admin can permanently delete a post
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Please log in to delete this post.' }, { status: 401 });
    }

    const { id } = await params;
    if (!id) {
      return NextResponse.json({ error: 'Post ID is required' }, { status: 400 });
    }

    const existing = await findPostByIdOrAlt(id);
    if (!existing) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }

    if (!isPostOwnerOrAdmin(session, existing)) {
      return NextResponse.json({ error: 'Forbidden: Only the post owner or Admin can delete this post.' }, { status: 403 });
    }

    await prisma.deal.deleteMany({
      where: { postId: existing.id },
    });

    await prisma.post.delete({
      where: { id: existing.id },
    });

    return NextResponse.json({
      success: true,
      deletedId: existing.id,
      message: 'Post permanently deleted.',
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to delete post' }, { status: 500 });
  }
}
