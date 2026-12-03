import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import {
  attachSessionCookie,
  hashPassword,
  isTrustedMutationRequest,
  signSessionToken,
} from '@/lib/server-auth';
import { mutateAtlasStore, toUserPublic } from '@/lib/server-store';

export async function POST(req: NextRequest) {
  if (!isTrustedMutationRequest(req)) {
    return NextResponse.json({ error: 'طلب غير مصرح به.' }, { status: 403 });
  }

  let body: { name?: unknown; email?: unknown; password?: unknown; roleTitle?: unknown };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: 'صيغة البيانات غير صالحة.' }, { status: 400 });
  }

  const name = typeof body.name === 'string' ? body.name.trim().slice(0, 60) : '';
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase().slice(0, 120) : '';
  const password = typeof body.password === 'string' ? body.password : '';
  const roleTitle =
    typeof body.roleTitle === 'string' && body.roleTitle.trim()
      ? body.roleTitle.trim().slice(0, 50)
      : 'مطور في أطلس التقنية';

  if (name.length < 2) {
    return NextResponse.json({ error: 'يرجى إدخال اسم لا يقل عن حرفين.' }, { status: 400 });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: 'يرجى إدخال بريد إلكتروني صحيح.' }, { status: 400 });
  }
  if (password.length < 6 || password.length > 128) {
    return NextResponse.json(
      { error: 'كلمة المرور يجب أن تكون بين 6 و128 محرفاً.' },
      { status: 400 }
    );
  }

  const result = await mutateAtlasStore((store) => {
    const exists = store.users.some((u) => u.email.trim().toLowerCase() === email);
    if (exists) {
      return { conflict: true as const };
    }

    const { salt, hash } = hashPassword(password);
    const id = `user-${crypto.randomUUID()}`;
    const initials = name.slice(0, 1) || 'م';
    const record = {
      id,
      name,
      email,
      roleTitle,
      initials,
      salt,
      passwordHash: hash,
      createdAt: Date.now(),
    };
    store.users.push(record);
    store.activities.unshift({
      id: `act-${Date.now()}`,
      actorName: name,
      text: `انضم ${name} إلى مجتمع أطلس التقنية`,
      time: 'الآن',
      createdAt: Date.now(),
    });
    store.activities = store.activities.slice(0, 12);

    return { conflict: false as const, user: toUserPublic(record) };
  });

  if (result.conflict) {
    return NextResponse.json(
      { error: 'هذا البريد الإلكتروني مسجل مسبقاً. جرّب تسجيل الدخول.' },
      { status: 409 }
    );
  }

  const token = signSessionToken(result.user);
  const res = NextResponse.json({ user: result.user, token }, { status: 201 });
  attachSessionCookie(req, res, token);
  return res;
}
