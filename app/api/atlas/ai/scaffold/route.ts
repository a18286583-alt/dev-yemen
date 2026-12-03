import { GoogleGenAI } from '@google/genai';
import { NextRequest, NextResponse } from 'next/server';
import { isTrustedMutationRequest } from '@/lib/server-auth';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function POST(req: NextRequest) {
  if (!isTrustedMutationRequest(req)) {
    return NextResponse.json({ error: 'طلب غير مصرح به.' }, { status: 403 });
  }

  let body: { description?: unknown };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: 'صيغة البيانات غير صالحة.' }, { status: 400 });
  }

  const description = typeof body.description === 'string' ? body.description.trim() : '';
  if (!description) {
    return NextResponse.json({ error: 'يرجى وصف المشروع لتوليد الهيكل.' }, { status: 400 });
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [
        {
          role: 'user',
          parts: [
            {
              text:
                'أنت مهندس برمجيات خبير. بناءً على وصف المشروع التالي، قم بتوليد خطة هيكل مجلدات مقترحة (Folder Structure) ومقترح لأمر التشغيل وأهم التقنيات بصيغة JSON نظيفة تحتوي على الحقول التالية: title, summary, techStack (array of strings), folderStructure (array of strings), installationCommand.',
            },
            { text: description },
          ],
        },
      ],
    });

    const text = response.text || '{}';
    // Clean markdown code blocks if any
    const cleaned = text.replace(/```json/g, '').replace(/```/g, '').trim();
    let parsed: any;
    try {
      parsed = JSON.parse(cleaned);
    } catch {
      parsed = { raw: text };
    }

    return NextResponse.json({ scaffold: parsed });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || 'تعذر توليد هيكل المشروع.' },
      { status: 500 }
    );
  }
}
