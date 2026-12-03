import { NextRequest, NextResponse } from 'next/server';
import {
  isSettingsPanelOwner,
  PRIMARY_SETTINGS_OWNER_EMAIL,
  sanitizeOwnerRestrictions,
} from '@/lib/owner-settings';
import { getSessionFromRequest, isTrustedMutationRequest } from '@/lib/server-auth';
import { mutateAtlasStore, readAtlasStore } from '@/lib/server-store';

export async function GET(req: NextRequest) {
  const session = getSessionFromRequest(req);
  const store = await readAtlasStore();
  const currentUser = session ? store.users.find((u) => u.id === session.uid) || null : null;

  return NextResponse.json({
    ownerRestrictions: store.ownerRestrictions || {},
    canManage: Boolean(currentUser && isSettingsPanelOwner(currentUser.email)),
  });
}

export async function PUT(req: NextRequest) {
  if (!isTrustedMutationRequest(req)) {
    return NextResponse.json({ error: 'طلب غير مصرح به.' }, { status: 403 });
  }

  const session = getSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ error: 'يجب تسجيل الدخول أولاً.' }, { status: 401 });
  }

  let body: { ownerRestrictions?: unknown };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: 'صيغة البيانات غير صالحة.' }, { status: 400 });
  }

  const result = await mutateAtlasStore((store) => {
    const user = store.users.find((u) => u.id === session.uid) || null;
    if (!user || !isSettingsPanelOwner(user.email)) {
      return { forbidden: true as const };
    }

    const sanitized = sanitizeOwnerRestrictions(body.ownerRestrictions);
    store.ownerRestrictions = sanitized;
    return { forbidden: false as const, ownerRestrictions: sanitized };
  });

  if (result.forbidden) {
    return NextResponse.json(
      {
        error: `هذه الصلاحية حصرية للحساب ${PRIMARY_SETTINGS_OWNER_EMAIL} فقط.`,
      },
      { status: 403 }
    );
  }

  return NextResponse.json({ ownerRestrictions: result.ownerRestrictions });
}
