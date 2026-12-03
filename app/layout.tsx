import type { Metadata } from 'next';
import { IBM_Plex_Sans_Arabic, IBM_Plex_Mono } from 'next/font/google';
import './globals.css';

const ibmPlexArabic = IBM_Plex_Sans_Arabic({
  subsets: ['arabic', 'latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
  display: 'swap',
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'أطلس التقنية | منصة المشاريع وبيئات العمل والمجتمع التقني',
  description:
    'منصة مجتمعية عربية للمشاريع البرمجية، نماذج الذكاء الاصطناعي، بيئات العمل الجاهزة، فحص توافق الأجهزة، ومختبر الأفكار.',
  openGraph: {
    title: 'أطلس التقنية | منصة المشاريع وبيئات العمل والمجتمع التقني',
    description:
      'منصة مجتمعية عربية للمشاريع البرمجية، نماذج الذكاء الاصطناعي، بيئات العمل الجاهزة، وفحص توافق الأجهزة.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'أطلس التقنية | منصة المشاريع والمجتمع التقني',
    description:
      'منصة مجتمعية عربية للمشاريع البرمجية، نماذج الذكاء الاصطناعي، وبيئات العمل الجاهزة.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="ar"
      dir="rtl"
      className={`dark ${ibmPlexArabic.variable} ${ibmPlexMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#8c94ff" />
      </head>
      <body
        className="min-h-screen bg-[#f4f6fb] text-slate-900 dark:bg-[#12141e] dark:text-slate-100 antialiased selection:bg-[#8c94ff]/25 selection:text-indigo-900 dark:selection:text-indigo-200"
        suppressHydrationWarning
      >
        {children}
        <script
          dangerouslySetInnerHTML={{
            __html:
              process.env.NODE_ENV === 'production'
                ? `
              if ('serviceWorker' in navigator) {
                window.addEventListener('load', function() {
                  navigator.serviceWorker.register('/sw.js').catch(function() {});
                });
              }
            `
                : `
              if ('serviceWorker' in navigator) {
                navigator.serviceWorker.getRegistrations().then(function(regs) {
                  regs.forEach(function(r) { r.unregister(); });
                }).catch(function() {});
                if ('caches' in window) {
                  caches.keys().then(function(keys) {
                    keys.forEach(function(k) { caches.delete(k); });
                  }).catch(function() {});
                }
              }
            `,
          }}
        />
      </body>
    </html>
  );
}
