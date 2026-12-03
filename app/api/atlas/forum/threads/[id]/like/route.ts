import { NextRequest, NextResponse } from 'next/server';
import { getSessionFromRequest, isTrustedMutationRequest } from '@/lib/server-auth';
import { mutateAtlasStore } from '@/lib/server-store';

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!isTrustedMutationRequest(req)) {
    return NextResponse.json({ error: 'طلب غير مصرح به.' }, { status: 403 });
  }
  const session = getSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ error: 'سجّل الدخول أولاً للتفاعل مع المواضيع.' }, { status: 401 });
  }

  const { id } = await context.params;
  const outcome = await mutateAtlasStore((store) => {
    const idx = store.forumThreads.findIndex((t) => t.id === id);
    if (idx === -1) return null;

    const target = store.forumThreads[idx];
    const likedList = Array.isArray(target.likedByUserIds) ? target.likedByUserIds : [];
    const alreadyLiked = likedList.includes(session.uid);
    const nextLikedList = alreadyLiked
      ? likedList.filter((uid) => uid !== session.uid)
      : [...likedList, session.uid];
    const nextLikes = Math.max(0, target.likes + (alreadyLiked ? -1 : 1));

    const updated = {
      ...target,
      likes: nextLikes,
      likedByUserIds: nextLikedList,
    };
    store.forumThreads[idx] = updated;
    return updated;
  });

  if (!outcome) {
    return NextResponse.json({ error: 'الموضوع غير موجود.' }, { status: 404 });
  }
  return NextResponse.json({ thread: outcome });
}
