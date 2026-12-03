'use client';

import { useRef, useState } from 'react';
import {
  Sparkles,
  Send,
  Bot,
  User,
  Loader2,
} from 'lucide-react';

interface ChatMessage {
  id: string;
  sender: 'user' | 'mentor';
  text: string;
  time: string;
}

interface AiMentorViewProps {
  onToast: (msg: string) => void;
}

const QUICK_PROMPTS = [
  'كيف أختار فكرة مشروع تخرج قوية في مجال الذكاء الاصطناعي؟',
  'ما الفرق الرئيسي بين SQL وNoSQL ومتى أستخدم كل منهما؟',
  'كيف أقوم بإعداد بيئة عمل محلية لتشغيل نماذج Ollama أوفلاين؟',
  'ما هي أفضل الممارسات لكتابة كود نظيف (Clean Code) في React؟',
];

export default function AiMentorView({ onToast }: AiMentorViewProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'msg-1',
      sender: 'mentor',
      text: 'أهلاً بك في الموجه الذكي لطلاب IT في أطلس التقنية! أنا هنا لمساعدتك في أفكار مشاريع التخرج، شرح الخوارزميات، حل الأخطاء البرمجية، واختيار التقنيات المناسبة لمشروعك القادم. كيف يمكنني مساعدتك اليوم؟',
      time: 'الآن',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const idSeqRef = useRef(2);

  const handleSend = async (textToSend?: string) => {
    const q = (textToSend || input).trim();
    if (!q || loading) return;

    const userMsgId = `msg-${idSeqRef.current++}`;
    const userMsg: ChatMessage = {
      id: userMsgId,
      sender: 'user',
      text: q,
      time: 'الآن',
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/atlas/ai/mentor', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'TechAtlas',
        },
        body: JSON.stringify({ prompt: q }),
      });
      const data = (await res.json()) as { reply?: string; error?: string };

      if (!res.ok || !data.reply) {
        onToast(data.error || 'تعذر الحصول على رد من الموجه الذكي.');
        setLoading(false);
        return;
      }

      const mentorMsgId = `msg-${idSeqRef.current++}`;
      const mentorMsg: ChatMessage = {
        id: mentorMsgId,
        sender: 'mentor',
        text: data.reply,
        time: 'الآن',
      };
      setMessages((prev) => [...prev, mentorMsg]);
    } catch {
      onToast('خطأ في الاتصال بالخادم.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4 pb-12 max-w-5xl mx-auto">
      {/* Hero Header */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-[24px] border border-indigo-300/40 dark:border-indigo-500/25 bg-gradient-to-l from-indigo-50 via-white to-white dark:from-indigo-500/10 dark:via-[#1c2030] dark:to-[#1c2030] p-5">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-indigo-600 dark:text-indigo-400 mb-1">
            <Sparkles className="w-4 h-4 animate-pulse text-indigo-500" />
            <span>الموجه الذكي المدعوم بـ Gemini لطلاب تكنولوجيا المعلومات</span>
          </div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            المستشار البرمجعي ومساعد مشاريع التخرج
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-2xl">
            اطرح أي استفسار تقني، اطلب مراجعة معمارية مشروع، أو استشر الموجه في اختيار التقنيات والمسار الأنسب لمستقبلك.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 dark:border-indigo-500/30 bg-indigo-50 dark:bg-indigo-500/15 px-3.5 py-1.5 text-xs font-bold text-indigo-700 dark:text-indigo-300">
            <Bot className="w-4 h-4" />
            <span>متصل ومتاح فوراً</span>
          </span>
        </div>
      </section>

      {/* Quick Prompt Pills */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">أسئلة مقترحة:</span>
        {QUICK_PROMPTS.map((prompt) => (
          <button
            key={prompt}
            type="button"
            onClick={() => void handleSend(prompt)}
            className="rounded-full border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#1c2030] hover:border-indigo-400 px-3 py-1.5 text-xs text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Chat Container */}
      <div className="rounded-2xl border border-slate-200 dark:border-white/[0.06] bg-white dark:bg-[#1c2030] p-4 sm:p-6 shadow-xl flex flex-col h-[520px]">
        {/* Messages List */}
        <div className="flex-1 overflow-y-auto space-y-4 pr-1 mb-4">
          {messages.map((m) => {
            const isMentor = m.sender === 'mentor';
            return (
              <div
                key={m.id}
                className={`flex items-start gap-3 ${isMentor ? '' : 'flex-row-reverse'}`}
              >
                <div
                  className={`flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                    isMentor
                      ? 'bg-gradient-to-br from-indigo-500 to-cyan-500 text-white shadow-md'
                      : 'bg-slate-200 dark:bg-[#252a3f] text-slate-800 dark:text-slate-200'
                  }`}
                >
                  {isMentor ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
                </div>

                <div
                  className={`max-w-[82%] sm:max-w-[75%] rounded-2xl p-4 text-xs sm:text-sm leading-relaxed ${
                    isMentor
                      ? 'bg-slate-50 dark:bg-[#161a29] border border-slate-200 dark:border-white/[0.06] text-slate-800 dark:text-slate-200'
                      : 'bg-[#8c94ff] text-[#111322] font-medium shadow-md'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{m.text}</p>
                  <span
                    className={`block mt-2 text-[10px] tabular-nums ${
                      isMentor ? 'text-slate-400 dark:text-slate-500' : 'text-[#2b304f]/80'
                    }`}
                  >
                    {m.time}
                  </span>
                </div>
              </div>
            );
          })}

          {loading && (
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-cyan-500 text-white shadow-md">
                <Bot className="w-4 h-4" />
              </div>
              <div className="rounded-2xl bg-slate-50 dark:bg-[#161a29] border border-slate-200 dark:border-white/[0.06] p-4 text-xs text-slate-500 flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-indigo-500" />
                <span>الموجه الذكي يحلل سؤالك ويعد الإجابة...</span>
              </div>
            </div>
          )}
        </div>

        {/* Input Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void handleSend();
          }}
          className="flex items-center gap-2 border-t border-slate-200 dark:border-white/[0.06] pt-3"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="اسأل الموجه الذكي عن البرمجة، مشاريع التخرج، أو العمارة السحابية..."
            className="flex-1 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#151928] px-4 py-3 text-xs sm:text-sm text-slate-900 dark:text-white outline-none focus:border-indigo-500"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#8c94ff] hover:bg-[#7b84fb] disabled:opacity-50 px-5 py-3 text-xs font-bold text-[#111322] shadow-lg shadow-indigo-500/20 transition-all cursor-pointer whitespace-nowrap"
          >
            <span>إرسال</span>
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
