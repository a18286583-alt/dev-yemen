import type { Metadata } from 'next';
import StandaloneToolPageClient from '@/components/devtools/StandaloneToolPageClient';

export const metadata: Metadata = {
  title: 'مختبر المطور الشامل — ATLAS DEVELOPER HUB | أطلس التقنية',
  description:
    'مكتبة هندسية متكاملة تضم 58 أداة واستوديو عملياً في 12 تخصصاً برمجياً وشبكياً وأمنياً وAndroid وتصميم UI داخل المتصفح.',
};

export default function DevToolsHubPage() {
  return <StandaloneToolPageClient />;
}
