'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { BookOpen, ClipboardCheck, Home, LineChart } from 'lucide-react'
import { Logo } from './logo'
import { Progress } from '@/components/ui/progress'
import { overallCompletion, useProgress } from '@/lib/progress'
import { cn } from '@/lib/utils'

export interface ShellLesson {
  id: string
  title: string
  sections: string[]
}

const NAV = [
  { href: '/', label: 'الرئيسية', icon: Home },
  { href: '/lessons', label: 'الدروس', icon: BookOpen },
  { href: '/exams', label: 'الاختبارات', icon: ClipboardCheck },
  { href: '/progress', label: 'تقدمي', icon: LineChart },
]

function isActive(pathname: string, href: string) {
  if (href === '/') return pathname === '/'
  return pathname === href || pathname.startsWith(`${href}/`)
}

export function SiteShell({ lessons, children }: { lessons: ShellLesson[]; children: React.ReactNode }) {
  const pathname = usePathname()
  const progress = useProgress()
  const allSections = lessons.flatMap((l) => l.sections)
  const overall = overallCompletion(progress, allSections)
  const lessonsDone = lessons.filter((l) => l.sections.every((s) => progress.sections[s])).length

  return (
    <div className="min-h-dvh lg:flex">
      <aside className="sticky top-0 hidden h-dvh w-[268px] shrink-0 flex-col border-l border-border bg-[#fbf9f1] px-5 py-6 lg:flex">
        <Link href="/" className="rounded-2xl px-1 py-1">
          <Logo />
        </Link>

        <nav className="mt-9 flex flex-col gap-1" aria-label="التنقل الرئيسي">
          {NAV.map((item) => {
            const active = isActive(pathname, item.href)
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'group flex items-center gap-3 rounded-xl px-3 py-2.5 text-[14.5px] font-semibold transition-colors',
                  active
                    ? 'bg-primary text-primary-foreground shadow-[0_8px_20px_-14px_rgba(14,94,84,.9)]'
                    : 'text-[#3d4b47] hover:bg-[#f1ede0]',
                )}
              >
                <item.icon className={cn('h-[18px] w-[18px]', active ? 'opacity-100' : 'opacity-60')} strokeWidth={2.2} />
                {item.label}
              </Link>
            )
          })}
        </nav>

        <div className="mt-auto space-y-4">
          <div className="rounded-2xl border border-border bg-card p-4">
            <div className="flex items-baseline justify-between">
              <span className="text-[12.5px] font-semibold text-muted-foreground">تقدمك في الوحدة</span>
              <span className="num text-[13px] font-bold text-primary">{overall.pct}%</span>
            </div>
            <Progress value={overall.pct} className="mt-2.5" />
            <p className="mt-2.5 text-[12px] leading-5 text-muted-foreground">
              <span className="num font-semibold text-foreground">{overall.done}</span> من{' '}
              <span className="num">{overall.total}</span> قسمًا ·{' '}
              <span className="num font-semibold text-foreground">{lessonsDone}</span> دروس مكتملة
            </p>
          </div>
          <p className="px-1 text-[11.5px] leading-5 text-muted-foreground">
            العلوم المتكاملة — الصف الأول الثانوي
            <br />
            الفصل الدراسي الأول
          </p>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-40 flex items-center justify-between gap-3 border-b border-border bg-background/90 px-4 py-3 backdrop-blur-md lg:hidden">
          <Link href="/">
            <Logo compact />
          </Link>
          <div className="flex items-center gap-2">
            <span className="num text-[12.5px] font-bold text-primary">{overall.pct}%</span>
            <Progress value={overall.pct} className="w-16" height={5} />
          </div>
        </header>

        <main className="flex-1 pb-24 lg:pb-0">{children}</main>

        <nav
          className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden"
          aria-label="التنقل"
        >
          <div className="mx-auto grid max-w-md grid-cols-4">
            {NAV.map((item) => {
              const active = isActive(pathname, item.href)
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'flex flex-col items-center gap-1 py-2.5 text-[11px] font-semibold transition-colors',
                    active ? 'text-primary' : 'text-muted-foreground',
                  )}
                >
                  <span
                    className={cn(
                      'flex h-8 w-12 items-center justify-center rounded-full transition-colors',
                      active && 'bg-primary-soft',
                    )}
                  >
                    <item.icon className="h-[19px] w-[19px]" strokeWidth={2.1} />
                  </span>
                  {item.label}
                </Link>
              )
            })}
          </div>
        </nav>
      </div>
    </div>
  )
}
