import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import StandaloneToolPageClient from '@/components/devtools/StandaloneToolPageClient';
import { DEV_TOOLS_REGISTRY, getToolBySlug } from '@/lib/devtools/registry';

export function generateStaticParams() {
  return DEV_TOOLS_REGISTRY.map((tool) => ({ slug: tool.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const tool = getToolBySlug(slug);
  if (!tool) {
    return { title: 'الأداة غير موجودة | أطلس التقنية' };
  }
  return {
    title: `${tool.titleAr} (${tool.titleEn}) | أدوات المطور اليومية — أطلس التقنية`,
    description: tool.description,
  };
}

export default async function StandaloneDevToolPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const tool = getToolBySlug(slug);
  if (!tool) {
    notFound();
  }
  return <StandaloneToolPageClient slug={tool.slug} />;
}
