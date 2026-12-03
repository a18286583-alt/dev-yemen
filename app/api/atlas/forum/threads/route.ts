import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { getSessionFromRequest, isTrustedMutationRequest } from '@/lib/server-auth';
import { mutateAtlasStore } from '@/lib/server-store';
import type { ForumCategory, ForumThread } from '@/lib/types';

export async function POST(req: NextRequest) {
  if (!isTrustedMutationRequest(req)) {
    return NextResponse.json({ error: 'طلب غير مصرح به.' }, { status: 403 });
  }
  const session = getSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ error: 'يجب تسجيل الدخول أولاً لنشر موضوع.' }, { status: 401 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: 'صيغة البيانات غير صالحة.' }, { status: 400 });
  }

  const title = typeof body.title === 'string' ? body.title.trim().slice(0, 140) : '';
  const content = typeof body.body === 'string' ? body.body.trim().slice(0, 3000) : '';
  const tag =
    typeof body.tag === 'string' && body.tag.trim()
      ? body.tag.trim().replace(/^#/, '').slice(0, 30)
      : 'TechAtlas';
  const category: Exclude<ForumCategory, 'all'> =
    body.category === 'projects' || body.category === 'help' || body.category === 'showcase'
      ? body.category
      : 'general';

  if (title.length < 3 || content.length < 5) {
    return NextResponse.json(
      { error: 'يرجى كتابة عنوان ومحتوى واضح للموضوع.' },
      { status: 400 }
    );
  }

  const newThread: ForumThread = {
    id: `thread-${crypto.randomUUID()}`,
    authorId: session.uid,
    category,
    title,
    author: session.name,
    initials: session.initials,
    role: session.roleTitle,
    time: 'الآن',
    tag,
    body: content,
    likes: 0,
    likedByUserIds: [],
    comments: 0,
    views: 1,
    hot: 60,
    unread: true,
    replies: [],
  };

  await mutateAtlasStore((store) => {
    store.forumThreads.unshift(newThread);
    store.activities.unshift({
      id: `act-${Date.now()}`,
      actorName: session.name,
      text: `${session.name} نشر موضوعاً في المنتدى: ${title}`,
      time: 'الآن',
      createdAt: Date.now(),
    });
    store.activities = store.activities.slice(0, 12);
  });

  return NextResponse.json({ thread: newThread }, { status: 201 });
}
