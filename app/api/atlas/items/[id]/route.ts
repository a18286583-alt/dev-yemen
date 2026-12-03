import { NextRequest, NextResponse } from 'next/server';
import { getSessionFromRequest, isTrustedMutationRequest } from '@/lib/server-auth';
import { mutateAtlasStore } from '@/lib/server-store';
import type { ChecklistStep, InstallType, ItemCategory, ItemVisibility } from '@/lib/types';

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
    const idx = store.items.findIndex((i) => i.id === id);
    if (idx === -1) return { status: 404 as const };
    const existing = store.items[idx];

    if (existing.ownerId !== session.uid && !session.isOwner) {
      return { status: 403 as const };
    }

    const updated = { ...existing };

    if (typeof body.name === 'string' && body.name.trim()) {
      updated.name = body.name.trim().slice(0, 100);
    }
    if (body.category === 'project' || body.category === 'model' || body.category === 'program') {
      updated.category = body.category as ItemCategory;
    }
    if (body.visibility === 'public' || body.visibility === 'private') {
      updated.visibility = body.visibility as ItemVisibility;
    }
    if (typeof body.version === 'string') updated.version = body.version.trim().slice(0, 40);
    if (body.sizeMB !== undefined) updated.sizeMB = Math.max(0, Math.min(500_000, Number(body.sizeMB) || 0));
    if (
      body.installType === 'web-app' ||
      body.installType === 'cli-tool' ||
      body.installType === 'desktop' ||
      body.installType === 'ai-model' ||
      body.installType === 'source'
    ) {
      updated.installType = body.installType as InstallType;
    }
    if (typeof body.platform === 'string') updated.platform = body.platform.trim().slice(0, 60);
    if (typeof body.repoOrPath === 'string') updated.repoOrPath = body.repoOrPath.trim().slice(0, 260);
    if (typeof body.command === 'string') updated.command = body.command.trim().slice(0, 260);
    if (typeof body.offlineReady === 'boolean') updated.offlineReady = body.offlineReady;
    if (body.minRamGB !== undefined) updated.minRamGB = Math.max(1, Math.min(512, Number(body.minRamGB) || 4));
    if (body.minVramGB !== undefined) updated.minVramGB = Math.max(0, Math.min(256, Number(body.minVramGB) || 0));
    if (Array.isArray(body.tags)) {
      updated.tags = body.tags
        .filter((t): t is string => typeof t === 'string')
        .map((t) => t.trim().slice(0, 30))
        .filter(Boolean)
        .slice(0, 10);
    }
    if (body.priority !== undefined) {
      updated.priority = Math.max(1, Math.min(5, Math.round(Number(body.priority) || 4)));
    }
    if (typeof body.favorite === 'boolean') updated.favorite = body.favorite;
    if (typeof body.notes === 'string') updated.notes = body.notes.trim().slice(0, 1200);
    if (Array.isArray(body.checklist)) {
      updated.checklist = body.checklist
        .slice(0, 30)
        .map((s, sIdx) => {
          const rec = s as { id?: unknown; text?: unknown; done?: unknown };
          const text = typeof rec?.text === 'string' ? rec.text.trim().slice(0, 140) : '';
          if (!text) return null;
          return {
            id: typeof rec.id === 'string' && rec.id ? rec.id.slice(0, 60) : `chk-${Date.now()}-${sIdx}`,
            text,
            done: Boolean(rec.done),
          };
        })
        .filter((s): s is ChecklistStep => Boolean(s));
    }

    store.items[idx] = updated;
    return { status: 200 as const, item: updated };
  });

  if (outcome.status === 404) {
    return NextResponse.json({ error: 'العنصر غير موجود.' }, { status: 404 });
  }
  if (outcome.status === 403) {
    return NextResponse.json(
      { error: 'لا يمكنك تعديل عنصر يملكه مستخدم آخر. يمكنك استنساخه لحسابك أولاً.' },
      { status: 403 }
    );
  }
  return NextResponse.json({ item: outcome.item });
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
    const target = store.items.find((i) => i.id === id);
    if (!target) return { status: 404 as const };
    if (target.ownerId !== session.uid) return { status: 403 as const };

    store.items = store.items.filter((i) => i.id !== id);
    store.stacks = store.stacks.map((s) => ({
      ...s,
      itemIds: s.itemIds.filter((itemId) => itemId !== id),
    }));
    store.activities.unshift({
      id: `act-${Date.now()}`,
      actorName: session.name,
      text: `${session.name} حذف ${target.name}`,
      time: 'الآن',
      createdAt: Date.now(),
    });
    store.activities = store.activities.slice(0, 12);
    return { status: 200 as const };
  });

  if (outcome.status === 404) {
    return NextResponse.json({ error: 'العنصر غير موجود.' }, { status: 404 });
  }
  if (outcome.status === 403) {
    return NextResponse.json({ error: 'لا تملك صلاحية حذف هذا العنصر.' }, { status: 403 });
  }
  return NextResponse.json({ ok: true });
}
