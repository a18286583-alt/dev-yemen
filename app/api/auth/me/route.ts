import { NextRequest, NextResponse } from 'next/server';
import { getSessionFromRequest } from '@/lib/server-auth';
import { readAtlasStore, toUserPublic } from '@/lib/server-store';

export async function GET(req: NextRequest) {
  const session = getSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ user: null });
  }

  const store = await readAtlasStore();
  const found = store.users.find((u) => u.id === session.uid);
  if (!found) {
    return NextResponse.json({ user: null });
  }

  return NextResponse.json({ user: toUserPublic(found) });
}
