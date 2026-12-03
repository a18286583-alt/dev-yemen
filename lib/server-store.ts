import fs from 'node:fs/promises';
import path from 'node:path';
import { isValidForumTheme } from './forum-themes';
import { sanitizeOwnerRestrictions } from './owner-settings';
import { isOwnerEmail } from './server-auth';
import {
  SEED_ACTIVITIES,
  SEED_FORUM_THREADS,
  SEED_HELPFUL_SITES,
  SEED_ITEMS,
  SEED_STACKS,
} from './seed-data';
import type {
  ActivityEntry,
  AtlasItem,
  ForumThread,
  HelpfulSite,
  TechStack,
  UserPublic,
} from './types';

export interface StoredUserRecord extends UserPublic {
  salt: string;
  passwordHash: string;
}

export interface AtlasStoreData {
  users: StoredUserRecord[];
  items: AtlasItem[];
  stacks: TechStack[];
  sites: HelpfulSite[];
  activities: ActivityEntry[];
  forumThreads: ForumThread[];
  ownerRestrictions: Record<string, boolean>;
}

const DATA_DIR = path.resolve(process.cwd(), '.atlas-data');
const STORE_PATH = path.resolve(DATA_DIR, 'store.json');

let writeChain: Promise<void> = Promise.resolve();

function createInitialStore(): AtlasStoreData {
  return {
    users: [],
    items: structuredClone(SEED_ITEMS),
    stacks: structuredClone(SEED_STACKS),
    sites: structuredClone(SEED_HELPFUL_SITES),
    activities: structuredClone(SEED_ACTIVITIES),
    forumThreads: structuredClone(SEED_FORUM_THREADS),
    ownerRestrictions: {},
  };
}

function mergeSeedSites(existing: HelpfulSite[] | undefined): HelpfulSite[] {
  if (!Array.isArray(existing) || existing.length === 0) {
    return structuredClone(SEED_HELPFUL_SITES);
  }
  const seedIds = new Set(SEED_HELPFUL_SITES.map((s) => s.id));
  const customSites = existing.filter((s) => s && typeof s.id === 'string' && !seedIds.has(s.id));
  const existingMap = new Map(existing.map((s) => [s.id, s]));
  const mergedSeeds = SEED_HELPFUL_SITES.map((seed) => existingMap.get(seed.id) || structuredClone(seed));
  return [...customSites, ...mergedSeeds];
}

export function toUserPublic(record: StoredUserRecord): UserPublic {
  const owner = isOwnerEmail(record.email);
  return {
    id: record.id,
    name: record.name,
    email: record.email,
    roleTitle: owner ? 'مدير المنتج · المالك الرسمي' : record.roleTitle,
    initials: record.initials,
    ...(record.avatarDataUrl ? { avatarDataUrl: record.avatarDataUrl } : {}),
    ...(isValidForumTheme(record.forumTheme) ? { forumTheme: record.forumTheme } : {}),
    isOwner: owner,
    createdAt: record.createdAt,
  };
}

export async function readAtlasStore(): Promise<AtlasStoreData> {
  await writeChain;
  try {
    const raw = await fs.readFile(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<AtlasStoreData>;
    return {
      users: Array.isArray(parsed.users) ? parsed.users : [],
      items: Array.isArray(parsed.items) ? parsed.items : structuredClone(SEED_ITEMS),
      stacks: Array.isArray(parsed.stacks) ? parsed.stacks : structuredClone(SEED_STACKS),
      sites: mergeSeedSites(parsed.sites),
      activities: Array.isArray(parsed.activities) ? parsed.activities : structuredClone(SEED_ACTIVITIES),
      forumThreads: Array.isArray(parsed.forumThreads)
        ? parsed.forumThreads
        : structuredClone(SEED_FORUM_THREADS),
      ownerRestrictions: sanitizeOwnerRestrictions(parsed.ownerRestrictions),
    };
  } catch (err) {
    const code = (err as NodeJS.ErrnoException)?.code;
    if (code === 'ENOENT') {
      const initial = createInitialStore();
      await fs.mkdir(DATA_DIR, { recursive: true });
      await fs.writeFile(STORE_PATH, JSON.stringify(initial, null, 2), 'utf8');
      return initial;
    }
    throw err;
  }
}

export async function mutateAtlasStore<T>(
  mutator: (store: AtlasStoreData) => T | Promise<T>
): Promise<T> {
  let result!: T;
  const run = writeChain.then(async () => {
    const current = await readAtlasStoreDirect();
    result = await mutator(current);
    await fs.mkdir(DATA_DIR, { recursive: true });
    const tempPath = `${STORE_PATH}.${process.pid}.${Date.now()}.tmp`;
    await fs.writeFile(tempPath, JSON.stringify(current, null, 2), 'utf8');
    await fs.rename(tempPath, STORE_PATH);
  });
  writeChain = run.catch(() => {});
  await run;
  return result;
}

async function readAtlasStoreDirect(): Promise<AtlasStoreData> {
  try {
    const raw = await fs.readFile(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<AtlasStoreData>;
    return {
      users: Array.isArray(parsed.users) ? parsed.users : [],
      items: Array.isArray(parsed.items) ? parsed.items : structuredClone(SEED_ITEMS),
      stacks: Array.isArray(parsed.stacks) ? parsed.stacks : structuredClone(SEED_STACKS),
      sites: mergeSeedSites(parsed.sites),
      activities: Array.isArray(parsed.activities) ? parsed.activities : structuredClone(SEED_ACTIVITIES),
      forumThreads: Array.isArray(parsed.forumThreads)
        ? parsed.forumThreads
        : structuredClone(SEED_FORUM_THREADS),
      ownerRestrictions: sanitizeOwnerRestrictions(parsed.ownerRestrictions),
    };
  } catch (err) {
    const code = (err as NodeJS.ErrnoException)?.code;
    if (code === 'ENOENT') {
      return createInitialStore();
    }
    throw err;
  }
}
