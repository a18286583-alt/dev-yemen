import { NextRequest, NextResponse } from 'next/server';
import { getSessionFromRequest, isTrustedMutationRequest } from '@/lib/server-auth';
import { mutateAtlasStore } from '@/lib/server-store';
import type { StackTargetOs, StackTheme } from '@/lib/types';

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!isTrustedMutationRequest(req)) {
    return NextResponse.json({ error: 'طلب غير مصرح به.' }, { status: 403 });
  }
  const session = getSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ error: 'يجب تسجيل الدخول أولاً.' }, { status: 401 });
  }

  const { id } = await context.params;
  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: 'صيغة البيانات غير صالحة.' }, { status: 400 });
  }

  const outcome = await mutateAtlasStore((store) => {
    const idx = store.stacks.findIndex((s) => s.id === id);
    if (idx === -1) return { status: 404 as const };
    const existing = store.stacks[idx];
    if (existing.ownerId !== session.uid) return { status: 403 as const };

    const updated = { ...existing };
    if (typeof body.name === 'string' && body.name.trim()) {
      updated.name = body.name.trim().slice(0, 100);
    }
    if (typeof body.version === 'string') updated.version = body.version.trim().slice(0, 30);
    if (body.visibility === 'public' || body.visibility === 'private') {
      updated.visibility = body.visibility;
    }
    if (
      body.targetOs === 'Windows' ||
      body.targetOs === 'Linux' ||
      body.targetOs === 'Cross-Platform'
    ) {
      updated.targetOs = body.targetOs as StackTargetOs;
    }
    if (
      body.theme === 'cyan' ||
      body.theme === 'amber' ||
      body.theme === 'purple' ||
      body.theme === 'emerald'
    ) {
      updated.theme = body.theme as StackTheme;
    }
    if (typeof body.description === 'string') {
      updated.description = body.description.trim().slice(0, 600);
    }
    if (Array.isArray(body.itemIds)) {
      updated.itemIds = body.itemIds
        .filter((itemId): itemId is string => typeof itemId === 'string')
        .slice(0, 40);
    }

    store.stacks[idx] = updated;
    return { status: 200 as const, stack: updated };
  });

  if (outcome.status === 404) {
    return NextResponse.json({ error: 'بيئة العمل غير موجودة.' }, { status: 404 });
  }
  if (outcome.status === 403) {
    return NextResponse.json({ error: 'لا تملك صلاحية تعديل بيئة العمل هذه.' }, { status: 403 });
  }
  return NextResponse.json({ stack: outcome.stack });
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!isTrustedMutationRequest(req)) {
    return NextResponse.json({ error: 'طلب غير مصرح به.' }, { status: 403 });
  }
  const session = getSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ error: 'يجب تسجيل الدخول أولاً.' }, { status: 401 });
  }

  const { id } = await context.params;
  const outcome = await mutateAtlasStore((store) => {
    const existing = store.stacks.find((s) => s.id === id);
    if (!existing) return { status: 404 as const };
    if (existing.ownerId !== session.uid) return { status: 403 as const };
    store.stacks = store.stacks.filter((s) => s.id !== id);
    return { status: 200 as const };
  });

  if (outcome.status === 404) {
    return NextResponse.json({ error: 'بيئة العمل غير موجودة.' }, { status: 404 });
  }
  if (outcome.status === 403) {
    return NextResponse.json({ error: 'لا تملك صلاحية حذف بيئة العمل هذه.' }, { status: 403 });
  }
  return NextResponse.json({ ok: true });
}
