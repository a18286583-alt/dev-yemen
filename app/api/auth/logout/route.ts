import { NextRequest, NextResponse } from 'next/server';
import { clearSessionCookie, isTrustedMutationRequest } from '@/lib/server-auth';

export async function POST(req: NextRequest) {
  if (!isTrustedMutationRequest(req)) {
    return NextResponse.json({ error: 'طلب غير مصرح به.' }, { status: 403 });
  }
  const res = NextResponse.json({ ok: true });
  clearSessionCookie(req, res);
  return res;
}
