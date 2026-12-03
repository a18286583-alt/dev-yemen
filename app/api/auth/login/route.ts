import { NextRequest, NextResponse } from 'next/server';
import {
  attachSessionCookie,
  isTrustedMutationRequest,
  signSessionToken,
  verifyPassword,
} from '@/lib/server-auth';
import { readAtlasStore, toUserPublic } from '@/lib/server-store';

export async function POST(req: NextRequest) {
  if (!isTrustedMutationRequest(req)) {
    return NextResponse.json({ error: 'طلب غير مصرح به.' }, { status: 403 });
  }

  let body: { email?: unknown; password?: unknown };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: 'صيغة البيانات غير صالحة.' }, { status: 400 });
  }

  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body.password === 'string' ? body.password : '';

  if (!email || !password) {
    return NextResponse.json(
      { error: 'يرجى إدخال البريد الإلكتروني وكلمة المرور.' },
      { status: 400 }
    );
  }

  const store = await readAtlasStore();
  const record = store.users.find((u) => u.email.trim().toLowerCase() === email);

  if (!record) {
    return NextResponse.json(
      {
        error: 'هذا البريد غير مسجل بعد في الخادم. اختر «إنشاء حساب جديد» لتسجيله وتعيين كلمة مرورك.',
        code: 'USER_NOT_FOUND',
      },
      { status: 404 }
    );
  }

  if (!verifyPassword(password, record.salt, record.passwordHash)) {
    return NextResponse.json(
      { error: 'كلمة المرور غير صحيحة. تأكد من كتابتها بشكل سليم.' },
      { status: 401 }
    );
  }

  const publicUser = toUserPublic(record);
  const token = signSessionToken(publicUser);
  const res = NextResponse.json({ user: publicUser, token });
  attachSessionCookie(req, res, token);
  return res;
}
