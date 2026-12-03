import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { getSessionFromRequest, isTrustedMutationRequest } from '@/lib/server-auth';
import { mutateAtlasStore } from '@/lib/server-store';
import type { HelpfulSite, SiteAudience, SiteCategory } from '@/lib/types';

function sanitizeCategory(val: unknown): SiteCategory {
  if (
    val === 'learning' ||
    val === 'docs' ||
    val === 'ui-design' ||
    val === 'tools' ||
    val === 'practice' ||
    val === 'ai-dev' ||
    val === 'forums' ||
    val === 'security-alt'
  ) {
    return val;
  }
  return 'tools';
}

function sanitizeAudience(val: unknown): SiteAudience {
  if (val === 'beginner' || val === 'developer') return val;
  return 'all';
}

function sanitizePricing(val: unknown): HelpfulSite['pricing'] {
  if (val === 'مفتوح المصدر' || val === 'مجاني مع خطط') return val;
  return 'مجاني';
}

export async function POST(req: NextRequest) {
  if (!isTrustedMutationRequest(req)) {
    return NextResponse.json({ error: 'طلب غير مصرح به.' }, { status: 403 });
  }
  const session = getSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ error: 'سجّل الدخول أولاً.' }, { status: 401 });
  }
  if (!session.isOwner) {
    return NextResponse.json(
      { error: 'إضافة المواقع للمعرض محصورة بمدير المنتج والمالك الرسمي للمنصة فقط.' },
      { status: 403 }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: 'صيغة البيانات غير صالحة.' }, { status: 400 });
  }

  const name = typeof body.name === 'string' ? body.name.trim().slice(0, 80) : '';
  const summary = typeof body.summary === 'string' ? body.summary.trim().slice(0, 260) : '';
  const rawUrl = typeof body.url === 'string' ? body.url.trim() : '';

  if (name.length < 2 || summary.length < 10) {
    return NextResponse.json(
      { error: 'يرجى إدخال اسم الموقع ووصف واضح لفائدته للجميع.' },
      { status: 400 }
    );
  }

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(rawUrl.startsWith('http://') || rawUrl.startsWith('https://') ? rawUrl : `https://${rawUrl}`);
  } catch {
    return NextResponse.json({ error: 'رابط الموقع غير صالح.' }, { status: 400 });
  }

  if (parsedUrl.protocol !== 'https:' && parsedUrl.protocol !== 'http:') {
    return NextResponse.json({ error: 'يُسمح فقط بروابط http أو https.' }, { status: 400 });
  }

  const gradients = [
    'from-[#3b82f6] via-[#2563eb] to-[#1e40af]',
    'from-[#38bdf8] via-[#2563eb] to-[#1d4ed8]',
    'from-[#60a5fa] via-[#3b82f6] to-[#1e3a8a]',
    'from-[#4f46e5] via-[#2563eb] to-[#1e3a8a]',
  ];

  const newSite: HelpfulSite = {
    id: `site-${crypto.randomUUID()}`,
    name,
    url: parsedUrl.toString(),
    domain: parsedUrl.hostname.replace(/^www\./, ''),
    category: sanitizeCategory(body.category),
    audience: sanitizeAudience(body.audience),
    pricing: sanitizePricing(body.pricing),
    summary,
    gradient: gradients[Math.floor(Math.random() * gradients.length)],
    addedByName: session.name,
    addedById: session.uid,
    createdAt: Date.now(),
  };

  await mutateAtlasStore((store) => {
    store.sites.unshift(newSite);
    store.activities.unshift({
      id: `act-${Date.now()}`,
      actorName: session.name,
      text: `${session.name} أضاف موقع ${newSite.name} لمعرض المواقع المساعدة`,
      time: 'الآن',
      createdAt: Date.now(),
    });
    store.activities = store.activities.slice(0, 12);
  });

  return NextResponse.json({ site: newSite }, { status: 201 });
}
