import type { Metadata, Viewport } from 'next'

import '@fontsource/cairo/arabic-400.css'
import '@fontsource/cairo/arabic-600.css'
import '@fontsource/cairo/arabic-700.css'
import '@fontsource/cairo/latin-400.css'
import '@fontsource/cairo/latin-600.css'
import '@fontsource/tajawal/arabic-500.css'
import '@fontsource/tajawal/arabic-700.css'
import '@fontsource/tajawal/arabic-800.css'
import '@fontsource/tajawal/latin-700.css'
import 'katex/dist/katex.min.css'
import './globals.css'

import { SiteShell } from '@/components/shell/site-shell'
import { getLessons } from '@/lib/content'

export const metadata: Metadata = {
  title: {
    default: 'مِسبار — منصة العلوم المتكاملة',
    template: '%s · مِسبار',
  },
  description:
    'منصة تفاعلية لمنهج العلوم المتكاملة للصف الأول الثانوي: شرح بالسبورة المرسومة والصوت، أسئلة تفاعلية، واختبارات بنتائج فورية.',
  applicationName: 'مِسبار',
  appleWebApp: { capable: true, title: 'مِسبار', statusBarStyle: 'default' },
}

export const viewport: Viewport = {
  themeColor: '#f2f4ee',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const lessons = getLessons().map((l) => ({
    id: l.lessonId,
    title: l.title,
    sections: l.sections.map((s) => s.sectionId),
  }))

  return (
    <html lang="ar" dir="rtl">
      <body>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:right-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
        >
          تخطَّ إلى المحتوى
        </a>
        <SiteShell lessons={lessons}>
          <div id="main">{children}</div>
        </SiteShell>
      </body>
    </html>
  )
}
