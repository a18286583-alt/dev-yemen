import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { getSessionFromRequest, isTrustedMutationRequest } from '@/lib/server-auth';
import { mutateAtlasStore } from '@/lib/server-store';
import type { ForumReply } from '@/lib/types';

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!isTrustedMutationRequest(req)) {
    return NextResponse.json({ error: 'طلب غير مصرح به.' }, { status: 403 });
  }
  const session = getSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ error: 'يجب تسجيل الدخول أولاً لإضافة رد.' }, { status: 401 });
  }

  const { id } = await context.params;
  let body: { body?: unknown };
  try {
    body = (await req.json()) as { body?: unknown };
  } catch {
    return NextResponse.json({ error: 'صيغة البيانات غير صالحة.' }, { status: 400 });
  }

  const replyBody = typeof body.body === 'string' ? body.body.trim().slice(0, 2000) : '';
  if (!replyBody) {
    return NextResponse.json({ error: 'نص الرد مطلوب.' }, { status: 400 });
  }

  const outcome = await mutateAtlasStore((store) => {
    const idx = store.forumThreads.findIndex((t) => t.id === id);
    if (idx === -1) return null;

    const reply: ForumReply = {
      id: `rep-${crypto.randomUUID()}`,
      authorId: session.uid,
      author: session.name,
      initials: session.initials,
      role: session.roleTitle,
      time: 'الآن',
      body: replyBody,
      createdAt: Date.now(),
    };

    const target = store.forumThreads[idx];
    const updated = {
      ...target,
      comments: target.comments + 1,
      replies: [...target.replies, reply],
    };
    store.forumThreads[idx] = updated;
    return updated;
  });

  if (!outcome) {
    return NextResponse.json({ error: 'الموضوع غير موجود.' }, { status: 404 });
  }
  return NextResponse.json({ thread: outcome }, { status: 201 });
}
