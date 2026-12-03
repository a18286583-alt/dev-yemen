import { NextRequest, NextResponse } from 'next/server';
import { getSessionFromRequest } from '@/lib/server-auth';
import { readAtlasStore, toUserPublic } from '@/lib/server-store';

export async function GET(req: NextRequest) {
  const session = getSessionFromRequest(req);
  const store = await readAtlasStore();

  const currentUser = session
    ? store.users.find((u) => u.id === session.uid) || null
    : null;

  const uid = currentUser?.id || null;

  const visibleItems = store.items.filter(
    (item) => item.visibility === 'public' || (uid && item.ownerId === uid)
  );
  const visibleStacks = store.stacks.filter(
    (stack) => stack.visibility === 'public' || (uid && stack.ownerId === uid)
  );

  const userAvatars: Record<string, string> = {};
  for (const u of store.users) {
    if (u.avatarDataUrl) {
      userAvatars[u.id] = u.avatarDataUrl;
    }
  }

  return NextResponse.json({
    user: currentUser ? toUserPublic(currentUser) : null,
    memberCount: store.users.length + 6,
    items: visibleItems,
    stacks: visibleStacks,
    sites: store.sites,
    activities: store.activities.slice(0, 10),
    forumThreads: store.forumThreads,
    userAvatars,
    ownerRestrictions: store.ownerRestrictions || {},
  });
}
