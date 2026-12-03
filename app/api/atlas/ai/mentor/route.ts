import { GoogleGenAI } from '@google/genai';
import { NextRequest, NextResponse } from 'next/server';
import { checkRateLimit, getClientIdentifier } from '@/lib/rate-limit';
import { isTrustedMutationRequest } from '@/lib/server-auth';

export async function POST(req: NextRequest) {
  if (!isTrustedMutationRequest(req)) {
    return NextResponse.json({ error: 'طلب غير مصرح به.' }, { status: 403 });
  }

  const clientId = getClientIdentifier(req);
  const rate = checkRateLimit(`mentor:${clientId}`, 20, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: `تجاوزت حد الطلبات المؤقت. حاول بعد ${rate.retryAfterSeconds} ثانية.` },
      { status: 429, headers: { 'Retry-After': String(rate.retryAfterSeconds) } }
    );
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json(
      {
        error:
          'خدمة الذكاء الاصطناعي غير مفعلة حالياً: لم يتم ضبط GEMINI_API_KEY في متغيرات الخادم (Settings > Secrets).',
      },
      { status: 503 }
    );
  }

  let body: { prompt?: unknown; history?: unknown };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: 'صيغة البيانات غير صالحة.' }, { status: 400 });
  }

  const prompt = typeof body.prompt === 'string' ? body.prompt.trim() : '';
  if (!prompt) {
    return NextResponse.json({ error: 'يرجى إدخال السؤال أو الاستفسار التقني.' }, { status: 400 });
  }
  if (prompt.length > 8000) {
    return NextResponse.json({ error: 'حجم السؤال يتجاوز الحد الأقصى المسموح (8000 حرف).' }, { status: 400 });
  }

  try {
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: [
        {
          role: 'user',
          parts: [
            {
              text:
                'أنت الموجه التقني الذكي في منصة «أطلس التقنية» المخصصة لطلاب تكنولوجيا المعلومات (IT) والمطورين. قدم إجابات دقيقة، عملية، ومكتوبة بلغة عربية تقنية واضحة مع أمثلة برمجية إن أمكن.',
            },
            { text: prompt },
          ],
        },
      ],
    });

    const reply = response.text || 'عذراً، لم أتمكن من معالجة الطلب في الوقت الحالي.';
    return NextResponse.json({ reply });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'تعذر الاتصال بخدمة الذكاء الاصطناعي.';
    return NextResponse.json({ error: msg }, { status: 502 });
  }
}
