import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { getSessionFromRequest, isTrustedMutationRequest } from '@/lib/server-auth';
import { mutateAtlasStore } from '@/lib/server-store';
import type { StackTargetOs, StackTheme, TechStack } from '@/lib/types';

export async function POST(req: NextRequest) {
  if (!isTrustedMutationRequest(req)) {
    return NextResponse.json({ error: 'طلب غير مصرح به.' }, { status: 403 });
  }
  const session = getSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ error: 'يجب تسجيل الدخول أولاً.' }, { status: 401 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: 'صيغة البيانات غير صالحة.' }, { status: 400 });
  }

  const name = typeof body.name === 'string' ? body.name.trim().slice(0, 100) : '';
  if (!name) {
    return NextResponse.json({ error: 'اسم بيئة العمل مطلوب.' }, { status: 400 });
  }

  const targetOs: StackTargetOs =
    body.targetOs === 'Windows' || body.targetOs === 'Linux' ? body.targetOs : 'Cross-Platform';
  const theme: StackTheme =
    body.theme === 'amber' || body.theme === 'purple' || body.theme === 'emerald'
      ? body.theme
      : 'cyan';

  const newStack: TechStack = {
    id: `stack-${crypto.randomUUID()}`,
    ownerId: session.uid,
    ownerName: session.name,
    visibility: body.visibility === 'private' ? 'private' : 'public',
    name,
    version: typeof body.version === 'string' ? body.version.trim().slice(0, 30) : 'v1.0',
    targetOs,
    theme,
    description: typeof body.description === 'string' ? body.description.trim().slice(0, 600) : '',
    itemIds: Array.isArray(body.itemIds)
      ? body.itemIds.filter((id): id is string => typeof id === 'string').slice(0, 40)
      : [],
    createdAt: Date.now(),
  };

  await mutateAtlasStore((store) => {
    store.stacks.unshift(newStack);
    store.activities.unshift({
      id: `act-${Date.now()}`,
      actorName: session.name,
      text: `${session.name} أنشأ بيئة العمل ${newStack.name}`,
      time: 'الآن',
      createdAt: Date.now(),
    });
    store.activities = store.activities.slice(0, 12);
  });

  return NextResponse.json({ stack: newStack }, { status: 201 });
}
