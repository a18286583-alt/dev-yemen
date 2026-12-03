'use client';

import { useMemo, useState } from 'react';
import {
  Flame,
  Trophy,
  CheckCircle2,
  XCircle,
  Award,
  Sparkles,
  RefreshCcw,
  ArrowLeft,
} from 'lucide-react';

interface QuestionItem {
  id: number;
  question: string;
  codeSnippet?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

const QUESTION_BANK: QuestionItem[] = [
  {
    id: 1,
    question: 'في جافاسكريبت، ما هو الناتج المتوقع لـ typeof NaN ؟',
    options: ['number', 'NaN', 'undefined', 'object'],
    correctIndex: 0,
    explanation: 'على الرغم من أن NaN تعني (Not a Number)، إلا أن النوع البرمجي لـ NaN في جافاسكريبت مصنف كـ number.',
  },
  {
    id: 2,
    question: 'أي من البروتوكولات التالية يُستخدم لتشفير وتأمين الاتصال في الويب (HTTPS) ؟',
    options: ['HTTP', 'TLS/SSL', 'FTP', 'SMTP'],
    correctIndex: 1,
    explanation: 'يستخدم بروتوكول TLS (Transport Layer Security) لتشفير حركة البيانات بين المتصفح والخادم بأمان تام.',
  },
  {
    id: 3,
    question: 'في قواعد البيانات العلائقية، ماذا يعني المصطلح ACID ؟',
    options: [
      'خصائص أمان الشبكات السحابية',
      'معايير موثوقية المعاملات (Atomicity, Consistency, Isolation, Durability)',
      'طريقة ضغط قواعد البيانات الكبيرة',
      'بروتوكول تواصل بين الميكروسيرفيس',
    ],
    correctIndex: 1,
    explanation: 'تضمن خصائص ACID أن المعاملات في قاعدة البيانات تتم بشكل موثوق وآمن دون فقدان أو تضارب في البيانات.',
  },
  {
    id: 4,
    question: 'ما هو الهدف الرئيسي من استخدام Git في هندسة البرمجيات ؟',
    options: [
      'تسريع سرعة الإنترنت',
      'إدارة النسخ وتتبع التغييرات والعمل الجماعي على الكود',
      'تشغيل السيرفرات السحابية',
      'تصميم واجهات المستخدم',
    ],
    correctIndex: 1,
    explanation: 'يُعد نظام Git نظام إدارة إصدارات موزع يسمح للمطورين بتتبع كل تعديل على الشفرة والتعاون بسهولة.',
  },
  {
    id: 5,
    question: 'ما هي التعقيد الزمني (Time Complexity) لعملية البحث الثنائي Binary Search في مصفوفة مرتبة؟',
    options: ['O(n)', 'O(log n)', 'O(n log n)', 'O(1)'],
    correctIndex: 1,
    explanation: 'البحث الثنائي يقسّم نطاق البحث إلى النصف في كل خطوة، مما يجعل تعقيده الزمني O(log n).',
  },
  {
    id: 6,
    question: 'في بروتوكول HTTP، ما معنى رمز الحالة 403 Forbidden؟',
    options: [
      'الخادم غير متصل بالإنترنت',
      'المورد غير موجود نهائياً',
      'الخادم فهم الطلب لكنه يرفض منح الصلاحية للوصول',
      'تم إنشاء المورد بنجاح',
    ],
    correctIndex: 2,
    explanation: 'رمز 403 يعني أن الطلب معروف ولكن المستخدم لا يملك صلاحية الوصول لهذا المورد.',
  },
  {
    id: 7,
    question: 'أي دالة تشفير تضمن إنتاج بصمة ثابتة الطول (256 بت) للتحقق من سلامة الملفات؟',
    options: ['Base64', 'SHA-256', 'URL Encode', 'JSON.stringify'],
    correctIndex: 1,
    explanation: 'خوارزمية SHA-256 تنتج بصمة رقمية بطول 256 بت لا تتطابق إذا تغير بت واحد داخل الملف.',
  },
  {
    id: 8,
    question: 'في TypeScript، ما الفائدة الأساسية من استخدام interface أو type قبل التشغيل؟',
    options: [
      'تحويل الكود إلى Python تلقائياً',
      'اكتشاف أخطاء أنواع البيانات أثناء كتابة الكود والبناء',
      'تقليل حجم الصور في الصفحة',
      'منع هجمات الشبكة تلقائياً',
    ],
    correctIndex: 1,
    explanation: 'يتحقق TypeScript من تطابق الأنواع وقت الترجمة (Compile-time) لمنع أخطاء وقت التشغيل.',
  },
  {
    id: 9,
    question: 'ما الفرق الجوهري بين الذاكرة Stack و Heap في معظم لغات البرمجة؟',
    options: [
      'Stack للمتغيرات المحلية واستدعاء الدوال السريع، وHeap للتخصيص الديناميكي للكائنات',
      'Stack لتخزين قواعد البيانات الدائمة فقط',
      'Heap أبطأ لأنها مخزنة على القرص الصلب',
      'لا يوجد فرق بينهما في الأداء',
    ],
    correctIndex: 0,
    explanation: 'تعمل Stack بنظام LIFO وهي سريعة ومنظمة للاستدعاءات، بينما Heap مرنة للكائنات طويلة العمر أو متغيرة الحجم.',
  },
  {
    id: 10,
    question: 'في تطوير الويب، لماذا نضع مفاتيح API السرية في الخادم بدلاً من المتصفح؟',
    options: [
      'لأن المتصفح لا يقبل النصوص الطويلة',
      'لأن أي كود يعمل في المتصفح يمكن لأي مستخدم فحصه واستخراج المفتاح منه',
      'لزيادة سرعة تحميل الخطوط العربية',
      'لأن الخادم يحولها إلى صور',
    ],
    correctIndex: 1,
    explanation: 'كود الواجهة الأمامية مكشوف للمستخدم عبر أدوات المطورين، لذا يجب حفظ الأسرار دائماً في بيئة الخادم.',
  },
  {
    id: 11,
    question: 'ما وظيفة Service Worker الأساسية في تطبيقات الويب التقدمية (PWA)؟',
    options: [
      'تحسين ألوان الخطوط في CSS',
      'العمل كوسيط شبكي لتخزين الملفات مؤقتاً ودعم التصفح دون اتصال',
      'تشفير قاعدة البيانات الخلفية',
      'ترجمة الموقع للغات متعددة',
    ],
    correctIndex: 1,
    explanation: 'يعمل Service Worker في الخلفية لاعتراض الطلبات وتقديم النسخ المخزنة عند انقطاع الإنترنت.',
  },
  {
    id: 12,
    question: 'أي بنية بيانات تمنح وصولاً متوسطاً بزمن O(1) عبر المفتاح؟',
    options: ['Linked List', 'Binary Tree', 'Hash Table / Map', 'Queue'],
    correctIndex: 2,
    explanation: 'تعتمد جداول التجزئة (Hash Tables / Map) على دالة Hash لحساب موقع القيمة مباشرة بزمن ثابت تقريباً.',
  },
];

interface DailyChallengeViewProps {
  totalXp: number;
  streakDays: number;
  todayKey: string;
  solvedChallengeDates: string[];
  onAwardChallengeXp: (xpDelta: number, solvedRound: boolean) => void;
}

export default function DailyChallengeView({
  totalXp,
  streakDays,
  todayKey,
  solvedChallengeDates,
  onAwardChallengeXp,
}: DailyChallengeViewProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [roundScore, setRoundScore] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [practiceOffset, setPracticeOffset] = useState(0);

  const alreadySolvedToday = solvedChallengeDates.includes(todayKey);

  const dailyQuestions = useMemo(() => {
    let hash = 0;
    for (let i = 0; i < todayKey.length; i += 1) {
      hash = (hash * 33 + todayKey.charCodeAt(i)) >>> 0;
    }
    const startIdx = (hash + practiceOffset) % QUESTION_BANK.length;
    const picked: QuestionItem[] = [];
    for (let i = 0; i < 4; i += 1) {
      picked.push(QUESTION_BANK[(startIdx + i * 3) % QUESTION_BANK.length]);
    }
    return picked;
  }, [todayKey, practiceOffset]);

  const currentQ = dailyQuestions[currentIndex];

  const handleSelectOption = (idx: number) => {
    if (isAnswered) return;
    setSelectedOption(idx);
    setIsAnswered(true);
    if (idx === currentQ.correctIndex) {
      setRoundScore((s) => s + 25);
      onAwardChallengeXp(25, false);
    }
  };

  const handleNext = () => {
    if (currentIndex + 1 < dailyQuestions.length) {
      setCurrentIndex((i) => i + 1);
      setSelectedOption(null);
      setIsAnswered(false);
    } else {
      setCompleted(true);
      onAwardChallengeXp(alreadySolvedToday ? 10 : 25, true);
    }
  };

  const handleRestart = () => {
    setCurrentIndex(0);
    setSelectedOption(null);
    setIsAnswered(false);
    setRoundScore(0);
    setCompleted(false);
    setPracticeOffset((o) => o + 1);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header Banner */}
      <div className="rounded-2xl bg-white dark:bg-[#1c2030] border border-slate-200 dark:border-white/[0.08] p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-2">
          <p className="text-xs font-semibold text-amber-600 dark:text-amber-400">
            التحدي التقني اليومي · {alreadySolvedToday ? 'تم إنجاز جولة اليوم' : 'متاح لكسب مكافأة اليوم'}
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            اختبر معلوماتك البرمجية واكسب نقاط XP يومياً
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 max-w-2xl">
            4 أسئلة متجددة يومياً في البرمجة والأنظمة والأمن، مع حفظ تلقائي لرصيدك وسلسلة التزامك.
          </p>
        </div>

        <div className="flex items-center gap-4 bg-slate-50 dark:bg-[#141724] rounded-2xl p-4 border border-slate-200 dark:border-white/[0.08] shrink-0">
          <div className="text-center px-3">
            <div className="flex items-center justify-center gap-1.5 text-orange-500 font-black text-xl tabular-nums">
              <Flame className="w-5 h-5 fill-orange-500" />
              <span>{streakDays} يوم</span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">سلسلة الالتزام</p>
          </div>
          <div className="h-8 w-px bg-slate-200 dark:bg-white/10" />
          <div className="text-center px-3">
            <div className="flex items-center justify-center gap-1.5 text-indigo-600 dark:text-[#8c94ff] font-black text-xl tabular-nums">
              <Trophy className="w-5 h-5" />
              <span>{totalXp} XP</span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">الرصيد الكلي</p>
          </div>
        </div>
      </div>

      {/* Challenge Card / Completion */}
      <div className="max-w-3xl mx-auto">
        {!completed ? (
          <div className="rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#1c2030] p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-400 dark:text-slate-500 tabular-nums">
              <span>
                السؤال {currentIndex + 1} من {dailyQuestions.length}
              </span>
              <span className="text-indigo-600 dark:text-[#8c94ff]">
                نقاط هذه الجولة: {roundScore} XP
              </span>
            </div>

            <div className="space-y-3">
              <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white leading-relaxed">
                {currentQ.question}
              </h2>
              {currentQ.codeSnippet && (
                <div
                  dir="ltr"
                  className="rounded-xl bg-slate-950 p-4 font-mono text-xs text-emerald-400 overflow-x-auto border border-white/10"
                >
                  <pre>{currentQ.codeSnippet}</pre>
                </div>
              )}
            </div>

            <div className="space-y-3">
              {currentQ.options.map((opt, idx) => {
                let btnStyle =
                  'border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#141724] text-slate-800 dark:text-slate-200 hover:border-[#8c94ff]';
                if (isAnswered) {
                  if (idx === currentQ.correctIndex) {
                    btnStyle =
                      'border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 font-bold';
                  } else if (idx === selectedOption) {
                    btnStyle =
                      'border-rose-500 bg-rose-500/10 text-rose-700 dark:text-rose-300';
                  } else {
                    btnStyle =
                      'opacity-50 border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#141724] text-slate-500';
                  }
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSelectOption(idx)}
                    disabled={isAnswered}
                    className={`w-full flex items-center justify-between p-4 rounded-xl border text-right transition-colors text-sm font-medium cursor-pointer ${btnStyle}`}
                  >
                    <span className="flex items-center gap-3">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white dark:bg-white/10 text-xs font-bold border border-slate-200 dark:border-white/10 tabular-nums">
                        {idx + 1}
                      </span>
                      <span>{opt}</span>
                    </span>
                    {isAnswered && idx === currentQ.correctIndex && (
                      <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                    )}
                    {isAnswered && idx === selectedOption && idx !== currentQ.correctIndex && (
                      <XCircle className="w-5 h-5 text-rose-500 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>

            {isAnswered && (
              <div className="rounded-xl bg-indigo-50 dark:bg-[#22273c] border border-indigo-200 dark:border-[#8c94ff]/25 p-4 space-y-4">
                <div className="flex items-start gap-3">
                  <Sparkles className="w-5 h-5 text-[#8c94ff] shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-indigo-900 dark:text-indigo-200">
                      التوضيح والتحليل التقني:
                    </p>
                    <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                      {currentQ.explanation}
                    </p>
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleNext}
                    className="flex items-center gap-2 rounded-xl bg-[#8c94ff] hover:bg-[#7b84fb] px-6 py-2.5 text-xs font-bold text-[#111322] cursor-pointer"
                  >
                    <span>
                      {currentIndex + 1 < dailyQuestions.length ? 'السؤال التالي' : 'إنهاء الجولة'}
                    </span>
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#1c2030] p-8 sm:p-12 text-center space-y-6">
            <div className="inline-flex h-20 w-20 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-500 border border-amber-500/30">
              <Award className="w-10 h-10" />
            </div>

            <div className="space-y-2">
              <h2 className="text-2xl font-black text-slate-900 dark:text-white">
                أحسنت! أتممت جولة التحدي بنجاح
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 tabular-nums">
                حصلت في هذه الجولة على{' '}
                <span className="font-bold text-indigo-600 dark:text-[#8c94ff]">
                  {roundScore} XP
                </span>{' '}
                وأصبح رصيدك الإجمالي{' '}
                <span className="font-bold text-emerald-600 dark:text-emerald-400">
                  {totalXp} XP
                </span>
                .
              </p>
            </div>

            <div className="flex justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={handleRestart}
                className="flex items-center gap-2 rounded-xl bg-[#8c94ff] hover:bg-[#7b84fb] px-6 py-3 text-xs font-bold text-[#111322] cursor-pointer"
              >
                <RefreshCcw className="w-4 h-4" />
                <span>جولة تدريب إضافية</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
