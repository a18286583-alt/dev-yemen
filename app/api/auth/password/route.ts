import { NextRequest, NextResponse } from 'next/server';
import {
  attachSessionCookie,
  getSessionFromRequest,
  hashPassword,
  isTrustedMutationRequest,
  signSessionToken,
  verifyPassword,
} from '@/lib/server-auth';
import { mutateAtlasStore, toUserPublic } from '@/lib/server-store';

export async function POST(req: NextRequest) {
  if (!isTrustedMutationRequest(req)) {
    return NextResponse.json({ error: 'طلب غير مصرح به.' }, { status: 403 });
  }

  const session = getSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ error: 'يرجى تسجيل الدخول أولاً.' }, { status: 401 });
  }

  let body: { currentPassword?: unknown; newPassword?: unknown };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: 'صيغة البيانات غير صالحة.' }, { status: 400 });
  }

  const currentPassword = typeof body.currentPassword === 'string' ? body.currentPassword : '';
  const newPassword = typeof body.newPassword === 'string' ? body.newPassword : '';

  if (!currentPassword) {
    return NextResponse.json(
      { error: 'يرجى إدخال كلمة المرور الحالية.' },
      { status: 400 }
    );
  }
  if (newPassword.length < 6 || newPassword.length > 128) {
    return NextResponse.json(
      { error: 'كلمة المرور الجديدة يجب أن تكون بين 6 و128 محرفاً.' },
      { status: 400 }
    );
  }
  if (currentPassword === newPassword) {
    return NextResponse.json(
      { error: 'كلمة المرور الجديدة يجب أن تختلف عن الكلمة الحالية.' },
      { status: 400 }
    );
  }

  const outcome = await mutateAtlasStore((store) => {
    const record = store.users.find((u) => u.id === session.uid);
    if (!record) {
      return { status: 'not_found' as const };
    }
    if (!verifyPassword(currentPassword, record.salt, record.passwordHash)) {
      return { status: 'invalid_current' as const };
    }

    const { salt, hash } = hashPassword(newPassword);
    record.salt = salt;
    record.passwordHash = hash;
    return { status: 'ok' as const, user: toUserPublic(record) };
  });

  if (outcome.status === 'not_found') {
    return NextResponse.json({ error: 'لم يتم العثور على الحساب.' }, { status: 404 });
  }
  if (outcome.status === 'invalid_current') {
    return NextResponse.json(
      { error: 'كلمة المرور الحالية غير صحيحة.' },
      { status: 401 }
    );
  }

  const token = signSessionToken(outcome.user);
  const res = NextResponse.json({ ok: true, user: outcome.user, token });
  attachSessionCookie(req, res, token);
  return res;
}
