import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { getSessionFromRequest, isTrustedMutationRequest } from '@/lib/server-auth';
import { mutateAtlasStore } from '@/lib/server-store';
import type { AtlasItem, ChecklistStep, InstallType, ItemCategory, ItemVisibility } from '@/lib/types';

function sanitizeCategory(val: unknown): ItemCategory {
  if (val === 'project' || val === 'model' || val === 'program') return val;
  return 'project';
}

function sanitizeInstallType(val: unknown): InstallType {
  if (
    val === 'web-app' ||
    val === 'cli-tool' ||
    val === 'desktop' ||
    val === 'ai-model' ||
    val === 'source'
  ) {
    return val;
  }
  return 'source';
}

function sanitizeVisibility(val: unknown): ItemVisibility {
  return val === 'private' ? 'private' : 'public';
}

function sanitizeChecklist(raw: unknown): ChecklistStep[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const cleaned = raw
    .slice(0, 30)
    .map((step, idx) => {
      const rec = step as { id?: unknown; text?: unknown; done?: unknown };
      const text = typeof rec?.text === 'string' ? rec.text.trim().slice(0, 140) : '';
      if (!text) return null;
      return {
        id:
          typeof rec.id === 'string' && rec.id.trim()
            ? rec.id.trim().slice(0, 60)
            : `chk-${Date.now()}-${idx}`,
        text,
        done: Boolean(rec.done),
      };
    })
    .filter((s): s is ChecklistStep => Boolean(s));
  return cleaned.length > 0 ? cleaned : undefined;
}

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
    return NextResponse.json({ error: 'اسم المشروع أو الأداة مطلوب.' }, { status: 400 });
  }

  const rawTags = Array.isArray(body.tags) ? body.tags : [];
  const tags = rawTags
    .filter((t): t is string => typeof t === 'string')
    .map((t) => t.trim().slice(0, 30))
    .filter(Boolean)
    .slice(0, 10);

  const newItem: AtlasItem = {
    id: `item-${crypto.randomUUID()}`,
    ownerId: session.uid,
    ownerName: session.name,
    visibility: sanitizeVisibility(body.visibility),
    category: sanitizeCategory(body.category),
    name,
    version: typeof body.version === 'string' ? body.version.trim().slice(0, 40) : 'v1.0',
    sizeMB: Math.max(0, Math.min(500_000, Number(body.sizeMB) || 0)),
    installType: sanitizeInstallType(body.installType),
    platform: typeof body.platform === 'string' ? body.platform.trim().slice(0, 60) : '',
    repoOrPath: typeof body.repoOrPath === 'string' ? body.repoOrPath.trim().slice(0, 260) : '',
    command: typeof body.command === 'string' ? body.command.trim().slice(0, 260) : '',
    offlineReady: Boolean(body.offlineReady),
    minRamGB: body.minRamGB !== undefined ? Math.max(1, Math.min(512, Number(body.minRamGB) || 4)) : undefined,
    minVramGB: body.minVramGB !== undefined ? Math.max(0, Math.min(256, Number(body.minVramGB) || 0)) : undefined,
    tags,
    priority: Math.max(1, Math.min(5, Math.round(Number(body.priority) || 4))),
    favorite: Boolean(body.favorite),
    notes: typeof body.notes === 'string' ? body.notes.trim().slice(0, 1200) : '',
    createdAt: Date.now(),
    checklist: sanitizeChecklist(body.checklist),
  };

  await mutateAtlasStore((store) => {
    store.items.unshift(newItem);
    store.activities.unshift({
      id: `act-${Date.now()}`,
      actorName: session.name,
      text:
        newItem.visibility === 'public'
          ? `${session.name} نشر ${newItem.name} للمجتمع`
          : `${session.name} أضاف ${newItem.name} لمساحته الخاصة`,
      time: 'الآن',
      createdAt: Date.now(),
    });
    store.activities = store.activities.slice(0, 12);
  });

  return NextResponse.json({ item: newItem }, { status: 201 });
}
