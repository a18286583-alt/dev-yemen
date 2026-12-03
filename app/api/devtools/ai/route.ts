import { GoogleGenAI } from '@google/genai';
import { NextRequest, NextResponse } from 'next/server';
import { checkRateLimit, getClientIdentifier } from '@/lib/rate-limit';
import { isTrustedMutationRequest } from '@/lib/server-auth';

type AiDevTask =
  | 'explain'
  | 'review'
  | 'fix-bug'
  | 'refactor'
  | 'unit-tests'
  | 'docs'
  | 'regex'
  | 'sql'
  | 'architecture'
  | 'prompt';

const TASK_INSTRUCTIONS: Record<AiDevTask, string> = {
  explain: 'اشرح الكود التالي باللغة العربية التقنية الواضحة سطراً بسطر أو حسب المراحل المنطقية مع ذكر التعقيد والملاحظات.',
  review: 'راجع الكود التالي هندسياً وأمنياً وحدد الأخطاء المحتملة، مشكلات الأداء، وثغرات الأمان مع مقترحات التحسين.',
  'fix-bug': 'حلل الخطأ أو السلوك غير المتوقع في الكود التالي وقدم النسخة المصححة مع توضيح السبب الجذري.',
  refactor: 'أعد هيكلة الكود التالي ليكون أنظف وأوضح وأسهل في الصيانة دون تغيير السلوك الأساسي.',
  'unit-tests': 'اكتب اختبارات وحدة (Unit Tests) تغطي الحالات الأساسية والحالات الحدية (Edge Cases) مع شرح موجز.',
  docs: 'اكتب توثيقاً فنياً احترافياً (JSDoc / TSDoc أو قسم README) يشرح المدخلات والمخرجات وأمثلة الاستخدام.',
  regex: 'حوّل الوصف المطلوب إلى تعبير نمطي (Regex) دقيق مع شرح كل جزء منه وأمثلة مطابقة وغير مطابقة.',
  sql: 'حوّل الوصف المطلوب إلى استعلام SQL منظم وآمن مع التنبيه لأي فهارس (Indexes) مقترحة.',
  architecture: 'اقترح بنية معمارية عملية لهذا المشروع تشمل الطبقات، قاعدة البيانات، والأمان باللغة العربية.',
  prompt: 'حسّن وحوّل هذا الطلب إلى Prompt هندسي محكم ومنظم يعطي أفضل نتائج من نماذج الذكاء الاصطناعي.',
};

export async function POST(req: NextRequest) {
  if (!isTrustedMutationRequest(req)) {
    return NextResponse.json({ error: 'طلب غير مصرح به.' }, { status: 403 });
  }

  const clientId = getClientIdentifier(req);
  const rate = checkRateLimit(`devtools-ai:${clientId}`, 20, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: `تجاوزت حد الطلبات المؤقت (20 طلب/دقيقة). حاول بعد ${rate.retryAfterSeconds} ثانية.` },
      { status: 429, headers: { 'Retry-After': String(rate.retryAfterSeconds) } }
    );
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json(
      {
        error:
          'يتطلب هذا المختبر مفتاح GEMINI_API_KEY مضبوطاً في إعدادات الخادم (Settings > Secrets). لم يتم ضبط المفتاح حالياً.',
        code: 'API_KEY_NOT_CONFIGURED',
      },
      { status: 503 }
    );
  }

  let body: { task?: unknown; input?: unknown; language?: unknown; context?: unknown };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: 'صيغة JSON غير صالحة.' }, { status: 400 });
  }

  const task = (typeof body.task === 'string' ? body.task : 'explain') as AiDevTask;
  if (!(task in TASK_INSTRUCTIONS)) {
    return NextResponse.json({ error: 'نوع المهمة المطلوبة غير مدعوم.' }, { status: 400 });
  }

  const input = typeof body.input === 'string' ? body.input.trim() : '';
  if (!input) {
    return NextResponse.json({ error: 'يرجى إدخال الكود أو الوصف أولاً.' }, { status: 400 });
  }
  if (input.length > 12_000) {
    return NextResponse.json(
      { error: 'حجم النص يتجاوز الحد الأقصى المسموح (12,000 حرف).' },
      { status: 400 }
    );
  }

  const language = typeof body.language === 'string' ? body.language.trim().slice(0, 40) : '';
  const extraContext = typeof body.context === 'string' ? body.context.trim().slice(0, 1000) : '';

  try {
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });

    const promptText = [
      'أنت مهندس برمجيات رئيسي ومراجع أمني في ATLAS DEVELOPER HUB بمنصة أطلس التقنية.',
      TASK_INSTRUCTIONS[task],
      language ? `اللغة / البيئة المستهدفة: ${language}` : '',
      extraContext ? `سياق إضافي: ${extraContext}` : '',
      '--- المدخلات ---',
      input,
    ]
      .filter(Boolean)
      .join('\n\n');

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: promptText,
    });

    const reply = response.text || 'لم يرجع النموذج إجابة نصية.';
    return NextResponse.json({
      ok: true,
      task,
      model: 'gemini-4-hydrogen',
      reply,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'تعذر إتمام الطلب عبر بوابة Gemini.';
    return NextResponse.json({ error: msg }, { status: 502 });
  }
}
