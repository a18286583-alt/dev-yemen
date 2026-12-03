import type {
  AtlasItem,
  ChecklistStep,
  HardwareProfile,
  InstallType,
  ItemCategory,
} from './types';

export function formatBytesFromMB(mb: number): string {
  const value = Number(mb) || 0;
  if (value >= 1024 * 1024) return `${(value / (1024 * 1024)).toFixed(2)} TB`;
  if (value >= 1024) return `${(value / 1024).toFixed(2)} GB`;
  return `${value.toFixed(value > 0 && value < 10 ? 1 : 0)} MB`;
}

export function categoryMeta(category: ItemCategory): { name: string; plural: string } {
  switch (category) {
    case 'project':
      return { name: 'مشروع', plural: 'المشاريع' };
    case 'model':
      return { name: 'نموذج ذكاء', plural: 'النماذج' };
    case 'program':
      return { name: 'أداة وبرنامج', plural: 'الأدوات' };
  }
}

export function installTypeLabel(installType: InstallType): string {
  switch (installType) {
    case 'web-app':
      return 'تطبيق ويب / SaaS';
    case 'cli-tool':
      return 'أداة سطر أوامر (CLI)';
    case 'desktop':
      return 'تطبيق سطح مكتب';
    case 'ai-model':
      return 'نموذج ذكاء اصطناعي';
    case 'source':
      return 'كود مصدري / قالب';
  }
}

export function sanitizeFileName(value: string): string {
  return String(value).replace(/[<>:"/\\|?*\u0000-\u001F]/g, '-').trim() || 'TechAtlas-Stack';
}

export function getChecklistProgress(checklist?: ChecklistStep[]): {
  done: number;
  total: number;
  percent: number;
} {
  if (!checklist || checklist.length === 0) {
    return { done: 0, total: 0, percent: 0 };
  }
  const done = checklist.filter((step) => step.done).length;
  const total = checklist.length;
  return {
    done,
    total,
    percent: Math.round((done / total) * 100),
  };
}

export function estimateModelMemory(
  item: Pick<AtlasItem, 'category' | 'installType' | 'sizeMB' | 'version' | 'minRamGB' | 'minVramGB'>
): {
  minRamGB: number;
  recommendedVramGB: number;
  quantNote: string;
} | null {
  if (item.category !== 'model' && item.installType !== 'ai-model') {
    return null;
  }
  const sizeGB = Math.max(0.25, (Number(item.sizeMB) || 0) / 1024);
  const versionUpper = (item.version || '').toUpperCase();
  let overheadFactor = 1.25;
  let quantNote = 'تقدير قياسي بناءً على حجم النموذج وسياق 4K';

  if (versionUpper.includes('Q4')) {
    overheadFactor = 1.28;
    quantNote = 'تكميم 4-bit: توازن ممتاز بين السرعة وجودة الاستجابة';
  } else if (versionUpper.includes('Q5')) {
    overheadFactor = 1.3;
    quantNote = 'تكميم 5-bit: دقة أعلى مع زيادة طفيفة في استهلاك الذاكرة';
  } else if (versionUpper.includes('Q8') || versionUpper.includes('FP16')) {
    overheadFactor = 1.35;
    quantNote = 'دقة عالية: يتطلب سعة VRAM / RAM أكبر للأداء السلس';
  }

  const recommendedVramGB = item.minVramGB || Math.ceil(sizeGB * overheadFactor * 10) / 10;
  const minRamGB = item.minRamGB || Math.max(4, Math.ceil(recommendedVramGB + 2));

  return {
    minRamGB,
    recommendedVramGB,
    quantNote,
  };
}

export interface ReadinessAuditResult {
  score: number;
  grade: 'ممتاز' | 'جيد جداً' | 'يحتاج إكمال';
  checks: Array<{ label: string; passed: boolean }>;
}

export function evaluateItemReadiness(item: AtlasItem): ReadinessAuditResult {
  const checklist = getChecklistProgress(item.checklist);
  const checks = [
    { label: 'وصف وملاحظات واضحة', passed: item.notes.trim().length >= 12 },
    { label: 'تحديد البيئة والمنصة', passed: item.platform.trim().length >= 2 },
    { label: 'توفر أمر تشغيل أو رابط/مسار', passed: item.command.trim().length > 0 || item.repoOrPath.trim().length > 0 },
    { label: 'وجود وسوم تصنيفية', passed: item.tags.length > 0 },
    {
      label: checklist.total > 0 ? 'تقدم في خطة التنفيذ' : 'تحديد الإصدار والجاهزية',
      passed: checklist.total > 0 ? checklist.percent >= 50 : item.version.trim().length > 0,
    },
  ];
  const passedCount = checks.filter((c) => c.passed).length;
  const score = Math.round((passedCount / checks.length) * 100);
  const grade = score >= 80 ? 'ممتاز' : score >= 60 ? 'جيد جداً' : 'يحتاج إكمال';
  return { score, grade, checks };
}

export interface HardwareCompatibilityResult {
  status: 'optimal' | 'caution' | 'upgrade';
  label: string;
  reason: string;
}

export function evaluateHardwareCompatibility(
  item: AtlasItem,
  profile: HardwareProfile
): HardwareCompatibilityResult {
  if (profile.offlineMode && !item.offlineReady) {
    return {
      status: 'caution',
      label: 'يتطلب إنترنت',
      reason: 'هذا العنصر يعتمد على واجهات أو خدمات متصلة بينما وضعك الحالي أوفلاين.',
    };
  }

  const modelMem = estimateModelMemory(item);
  const reqRam = item.minRamGB || modelMem?.minRamGB || (item.sizeMB > 4000 ? 16 : 4);
  const reqVram = item.minVramGB || modelMem?.recommendedVramGB || 0;

  if (reqVram > 0 && profile.vramGB < reqVram && profile.ramGB < reqRam + 4) {
    return {
      status: 'upgrade',
      label: 'يحتاج مواصفات أعلى',
      reason: `يتطلب نحو ${reqVram} GB VRAM أو ${reqRam + 4} GB RAM للتشغيل السلس.`,
    };
  }

  if (profile.ramGB < reqRam) {
    return {
      status: 'upgrade',
      label: 'الذاكرة غير كافية',
      reason: `يتطلب على الأقل ${reqRam} GB RAM (جهازك ${profile.ramGB} GB).`,
    };
  }

  if (reqVram > 0 && profile.vramGB < reqVram) {
    return {
      status: 'caution',
      label: 'يعمل على المعالج',
      reason: `VRAM أقل من ${reqVram} GB؛ سيعمل عبر RAM بسرعة أبطأ قليلاً.`,
    };
  }

  const osLower = profile.os.toLowerCase();
  const platLower = item.platform.toLowerCase();
  if (
    (osLower === 'linux' && platLower.includes('windows only')) ||
    (osLower === 'macos' && platLower.includes('windows only'))
  ) {
    return {
      status: 'caution',
      label: 'توافق نظام جزئي',
      reason: `موجّه أساساً لـ ${item.platform}، قد يتطلب طبقة توافق.`,
    };
  }

  return {
    status: 'optimal',
    label: 'متوافق بسلاسة',
    reason: `يعمل بكفاءة على ${profile.os} مع ${profile.ramGB} GB RAM.`,
  };
}
