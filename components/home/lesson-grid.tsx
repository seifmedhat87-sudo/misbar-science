'use client'

import Link from 'next/link'
import { ArrowLeft, Check, PlayCircle } from 'lucide-react'
import { lessonCompletion, useProgress } from '@/lib/progress'
import { Progress } from '@/components/ui/progress'
import { cn } from '@/lib/utils'

export interface LessonCardData {
  id: string
  order: number
  title: string
  sections: string[]
  minutes: number
  questions: number
}

export function LessonGrid({ lessons }: { lessons: LessonCardData[] }) {
  const progress = useProgress()

  return (
    <div className="grid gap-2.5 sm:grid-cols-2">
      {lessons.map((lesson) => {
        const c = lessonCompletion(progress, lesson.id, lesson.sections)
        const pct = c.total ? Math.round((c.done / c.total) * 100) : 0
        return (
          <Link
            key={lesson.id}
            href={`/lessons/${lesson.id}`}
            className={cn(
              'group surface flex items-center gap-3.5 p-4 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lift',
              c.complete && 'border-primary/25',
            )}
          >
            <span
              className={cn(
                'num flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl font-display text-[17px] font-extrabold',
                c.complete ? 'bg-primary text-primary-foreground' : 'bg-muted text-[#43524e]',
              )}
            >
              {c.complete ? <Check className="h-5 w-5" /> : String(lesson.order).padStart(2, '0')}
            </span>

            <div className="min-w-0 flex-1">
              <h3 className="line-clamp-2 font-display text-[15.5px] font-bold leading-6 text-foreground">{lesson.title}</h3>
              <div className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] text-muted-foreground">
                <span className="num whitespace-nowrap">{lesson.sections.length} أقسام</span>
                <span className="opacity-40">·</span>
                <span className="num whitespace-nowrap">{lesson.minutes} د</span>
                <span className="opacity-40">·</span>
                <span className="num whitespace-nowrap">{lesson.questions} سؤالًا</span>
              </div>
              <div className="mt-2 flex items-center gap-2">
                <Progress value={pct} height={4} className="max-w-[160px]" tone={c.complete ? 'ok' : 'primary'} />
                <span className="num text-[10.5px] font-semibold text-muted-foreground">{pct}%</span>
              </div>
            </div>

            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors group-hover:border-primary/30 group-hover:bg-primary-soft group-hover:text-primary">
              {c.done > 0 && !c.complete ? <PlayCircle className="h-4 w-4" /> : <ArrowLeft className="h-4 w-4" />}
            </span>
          </Link>
        )
      })}
    </div>
  )
}
