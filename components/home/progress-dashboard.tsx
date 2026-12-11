'use client'

import Link from 'next/link'
import { ArrowLeft, Check, RotateCcw, Trophy } from 'lucide-react'
import { lessonCompletion, overallCompletion, progressActions, useProgress } from '@/lib/progress'
import type { LessonCardData } from './lesson-grid'
import { Progress } from '@/components/ui/progress'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

export function ProgressDashboard({
  lessons,
  stats,
}: {
  lessons: LessonCardData[]
  stats: { lessons: number; sections: number; questions: number; figures: number; audioClips: number; minutes: number }
}) {
  const progress = useProgress()
  const allSections = lessons.flatMap((l) => l.sections)
  const overall = overallCompletion(progress, allSections)
  const lessonsDone = lessons.filter((l) => l.sections.every((s) => progress.sections[s])).length
  const attempts = progress.attempts

  return (
    <div className="mx-auto max-w-page px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <span className="eyebrow">لوحة المتابعة</span>
      <h1 className="mt-1.5 font-display text-[28px] font-extrabold tracking-tight text-foreground sm:text-[36px]">
        تقدمي
      </h1>

      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        <div className="surface p-5">
          <p className="text-[12px] font-semibold text-muted-foreground">إنجاز الوحدة</p>
          <p className="num mt-1 font-display text-[30px] font-extrabold leading-none text-primary">{overall.pct}%</p>
          <Progress value={overall.pct} className="mt-3" />
          <p className="num mt-2 text-[11.5px] text-muted-foreground">
            {overall.done} من {overall.total} قسمًا
          </p>
        </div>
        <div className="surface p-5">
          <p className="text-[12px] font-semibold text-muted-foreground">دروس مكتملة</p>
          <p className="num mt-1 font-display text-[30px] font-extrabold leading-none text-foreground">
            {lessonsDone}
            <span className="text-[16px] font-bold text-muted-foreground">/{stats.lessons}</span>
          </p>
          <div className="mt-3 flex gap-1">
            {lessons.map((l) => {
              const c = lessonCompletion(progress, l.id, l.sections)
              return (
                <span
                  key={l.id}
                  className={cn('h-1.5 flex-1 rounded-full', c.complete ? 'bg-ok' : c.done ? 'bg-primary/40' : 'bg-muted')}
                />
              )
            })}
          </div>
          <p className="mt-2 text-[11.5px] text-muted-foreground">شريط لكل درس بالترتيب</p>
        </div>
        <div className="surface p-5">
          <p className="text-[12px] font-semibold text-muted-foreground">اختبارات أُنجزت</p>
          <p className="num mt-1 font-display text-[30px] font-extrabold leading-none text-foreground">{attempts.length}</p>
          <p className="mt-3 flex items-center gap-1.5 text-[11.5px] text-muted-foreground">
            <Trophy className="h-3.5 w-3.5 text-gold" />
            {attempts.length ? `أفضل نتيجة ${Math.max(...attempts.map((a) => (a.total ? Math.round((a.score / a.total) * 100) : 0)))}%` : 'لم تُنجز اختبارًا بعد'}
          </p>
        </div>
      </div>

      <section className="mt-8">
        <h2 className="font-display text-[19px] font-bold text-foreground">الدروس</h2>
        <div className="mt-3 space-y-1.5">
          {lessons.map((lesson) => {
            const c = lessonCompletion(progress, lesson.id, lesson.sections)
            const pct = c.total ? Math.round((c.done / c.total) * 100) : 0
            return (
              <Link
                key={lesson.id}
                href={`/lessons/${lesson.id}`}
                className="surface flex items-center gap-3 p-3 transition-colors hover:border-border-strong"
              >
                <span
                  className={cn(
                    'num flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[12px] font-bold',
                    c.complete ? 'bg-primary text-primary-foreground' : 'bg-muted text-[#43524e]',
                  )}
                >
                  {c.complete ? <Check className="h-4 w-4" /> : String(lesson.order).padStart(2, '0')}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13.5px] font-semibold text-foreground">{lesson.title}</span>
                  <span className="num text-[11px] text-muted-foreground">
                    {c.done}/{c.total} أقسام
                  </span>
                </span>
                <Progress value={pct} className="w-20 sm:w-32" height={4} tone={c.complete ? 'ok' : 'primary'} />
                <ArrowLeft className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
              </Link>
            )
          })}
        </div>
      </section>

      <section className="mt-8">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-[19px] font-bold text-foreground">آخر الاختبارات</h2>
          {attempts.length ? (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                if (window.confirm('هل تريد مسح كل تقدمك ونتائجك؟')) progressActions.reset()
              }}
            >
              <RotateCcw className="h-3.5 w-3.5" /> مسح التقدم
            </Button>
          ) : null}
        </div>
        {attempts.length ? (
          <div className="mt-3 overflow-hidden rounded-2xl border border-border bg-card">
            {attempts.slice(0, 12).map((a, i) => {
              const p = a.total ? Math.round((a.score / a.total) * 100) : 0
              return (
                <div
                  key={a.id}
                  className={cn('flex items-center gap-3 px-3.5 py-2.5', i > 0 && 'border-t border-border')}
                >
                  <span className="min-w-0 flex-1 truncate text-[13px] font-semibold text-foreground">{a.title}</span>
                  <Badge variant={p >= 75 ? 'ok' : p >= 50 ? 'gold' : 'err'}>
                    <span className="num">{p}%</span>
                  </Badge>
                  <span className="num hidden text-[11px] text-muted-foreground sm:inline">
                    {new Date(a.at).toLocaleDateString('ar-EG', { day: 'numeric', month: 'short' })}
                  </span>
                </div>
              )
            })}
          </div>
        ) : (
          <div className="surface mt-3 p-6 text-center">
            <p className="text-[13.5px] text-muted-foreground">لم تُنجز اختبارًا بعد. ابدأ باختبار الدرس الأول.</p>
            <Button asChild size="sm" className="mt-3">
              <Link href="/exams">إلى الاختبارات</Link>
            </Button>
          </div>
        )}
      </section>
    </div>
  )
}
