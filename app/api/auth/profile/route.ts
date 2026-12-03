import { NextRequest, NextResponse } from 'next/server';
import { isValidForumTheme } from '@/lib/forum-themes';
import {
  attachSessionCookie,
  getSessionFromRequest,
  isOwnerEmail,
  isTrustedMutationRequest,
  signSessionToken,
} from '@/lib/server-auth';
import { mutateAtlasStore, toUserPublic } from '@/lib/server-store';

const SAFE_IMAGE_DATA_URL_REGEX = /^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/;
const MAX_AVATAR_DATA_URL_LEN = 350_000;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function PATCH(req: NextRequest) {
  if (!isTrustedMutationRequest(req)) {
    return NextResponse.json({ error: 'طلب غير مصرح به.' }, { status: 403 });
  }

  const session = getSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ error: 'يرجى تسجيل الدخول أولاً.' }, { status: 401 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: 'صيغة البيانات غير صالحة.' }, { status: 400 });
  }

  let nextName: string | undefined;
  if (body.name !== undefined) {
    if (typeof body.name !== 'string' || body.name.trim().length < 2) {
      return NextResponse.json(
        { error: 'يجب أن لا يقل الاسم عن حرفين.' },
        { status: 400 }
      );
    }
    nextName = body.name.trim().slice(0, 60);
  }

  let nextEmail: string | undefined;
  if (body.email !== undefined) {
    if (typeof body.email !== 'string' || !EMAIL_REGEX.test(body.email.trim().toLowerCase())) {
      return NextResponse.json(
        { error: 'يرجى إدخال بريد إلكتروني صحيح.' },
        { status: 400 }
      );
    }
    nextEmail = body.email.trim().toLowerCase().slice(0, 120);
  }

  let nextRoleTitle: string | undefined;
  if (body.roleTitle !== undefined) {
    if (typeof body.roleTitle !== 'string' || !body.roleTitle.trim()) {
      return NextResponse.json(
        { error: 'يرجى إدخال مسمى وظيفي صحيح.' },
        { status: 400 }
      );
    }
    nextRoleTitle = body.roleTitle.trim().slice(0, 50);
  }

  let avatarUpdate: string | null | undefined = undefined;
  if (body.avatarDataUrl !== undefined) {
    if (body.avatarDataUrl === null || body.avatarDataUrl === '') {
      avatarUpdate = null;
    } else if (typeof body.avatarDataUrl === 'string') {
      const cleaned = body.avatarDataUrl.trim();
      if (
        cleaned.length > MAX_AVATAR_DATA_URL_LEN ||
        !SAFE_IMAGE_DATA_URL_REGEX.test(cleaned)
      ) {
        return NextResponse.json(
          { error: 'صيغة الصورة غير مدعومة أو حجمها كبير جداً (الحد الأقصى PNG/JPG/WebP).' },
          { status: 400 }
        );
      }
      avatarUpdate = cleaned;
    } else {
      return NextResponse.json({ error: 'قيمة الصورة غير صالحة.' }, { status: 400 });
    }
  }

  let forumThemeUpdate: ReturnType<typeof isValidForumTheme> extends boolean
    ? string | undefined
    : never = undefined;
  if (body.forumTheme !== undefined) {
    if (!isValidForumTheme(body.forumTheme)) {
      return NextResponse.json({ error: 'ثيم المنتدى المختار غير صالح.' }, { status: 400 });
    }
    forumThemeUpdate = body.forumTheme;
  }

  const outcome = await mutateAtlasStore((store) => {
    const record = store.users.find((u) => u.id === session.uid);
    if (!record) return { status: 'not_found' as const };

    if (nextEmail !== undefined && nextEmail !== record.email.toLowerCase()) {
      if (isOwnerEmail(record.email)) {
        return { status: 'owner_email_locked' as const };
      }
      const duplicate = store.users.some(
        (u) => u.id !== record.id && u.email.toLowerCase() === nextEmail
      );
      if (duplicate) {
        return { status: 'duplicate_email' as const };
      }
      record.email = nextEmail;
    }

    if (nextName !== undefined) {
      record.name = nextName;
      record.initials = nextName.slice(0, 1) || record.initials;
    }
    if (nextRoleTitle !== undefined) {
      record.roleTitle = nextRoleTitle;
    }
    if (avatarUpdate === null) {
      delete record.avatarDataUrl;
    } else if (avatarUpdate !== undefined) {
      record.avatarDataUrl = avatarUpdate;
    }
    if (forumThemeUpdate !== undefined && isValidForumTheme(forumThemeUpdate)) {
      record.forumTheme = forumThemeUpdate;
    }

    return { status: 'ok' as const, user: toUserPublic(record) };
  });

  if (outcome.status === 'not_found') {
    return NextResponse.json({ error: 'لم يتم العثور على الحساب.' }, { status: 404 });
  }
  if (outcome.status === 'owner_email_locked') {
    return NextResponse.json(
      { error: 'البريد الإلكتروني الرسمي للمالك محمي ولا يمكن تغييره.' },
      { status: 403 }
    );
  }
  if (outcome.status === 'duplicate_email') {
    return NextResponse.json(
      { error: 'هذا البريد الإلكتروني مستخدم بالفعل في حساب آخر.' },
      { status: 409 }
    );
  }

  const refreshedToken = signSessionToken(outcome.user);
  const res = NextResponse.json({ user: outcome.user, token: refreshedToken });
  attachSessionCookie(req, res, refreshedToken);
  return res;
}
