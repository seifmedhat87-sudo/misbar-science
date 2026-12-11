'use client'

import { ArrowLeft, Target } from 'lucide-react'
import Link from 'next/link'
import type { Figure, LessonSection, Question, WhiteboardScript } from '@/lib/content'
import { asset } from '@/lib/assets'
import { Whiteboard } from '@/components/board/whiteboard'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

export function SectionPlayer({
  index,
  section,
  script,
  duration,
  boardQuestions,
  figures,
  completed,
  onComplete,
}: {
  index: number
  section: LessonSection
  script?: WhiteboardScript
  duration: number
  boardQuestions: Record<string, Question>
  figures: Figure[]
  completed: boolean
  onComplete: () => void
}) {
  return (
    <section id={section.sectionId} className="scroll-mt-24">
      <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-1.5">
        <span
          className={cn(
            'num flex h-8 w-8 items-center justify-center rounded-full text-[13px] font-bold',
            completed ? 'bg-primary text-primary-foreground' : 'bg-muted text-[#4a5a56]',
          )}
        >
          {index}
        </span>
        <h3 className="font-display text-[19px] font-bold text-foreground">{section.title}</h3>
        <span className="num text-[12.5px] text-muted-foreground">
          ص{section.pageRef} · {section.durationMinutes} د
        </span>
        {completed ? <Badge variant="ok">مكتمل</Badge> : null}
      </div>

      <div className="mb-3 flex items-start gap-2 rounded-xl border border-border bg-card-2 px-3.5 py-2.5">
        <Target className="mt-1 h-4 w-4 shrink-0 text-primary" />
        <p className="text-[13.5px] leading-6 text-[#3d4b47]">
          <span className="font-bold text-foreground">هدف القسم: </span>
          {section.objective}
        </p>
      </div>

      {script ? (
        <Whiteboard
          script={script}
          duration={duration}
          boardQuestions={boardQuestions}
          completed={completed}
          onComplete={onComplete}
        />
      ) : (
        <div className="rounded-2xl border border-dashed border-border-strong bg-card-2 p-6 text-center text-[13.5px] text-muted-foreground">
          لا يوجد مقطع سبورة لهذا القسم بعد.
        </div>
      )}

      <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
        {section.steps.map((step, i) => (
          <div key={i} className="rounded-xl border border-border bg-card px-3.5 py-3">
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-[14px] font-bold text-foreground">{step.title}</h4>
              <span className="num shrink-0 rounded-full bg-muted px-1.5 py-0.5 text-[11px] font-semibold text-muted-foreground">
                ص{step.pageRef}
              </span>
            </div>
            <p className="mt-1 text-[13px] leading-6 text-[#4a5a56]">{step.explain}</p>
          </div>
        ))}
      </div>

      {figures.length ? (
        <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
          {figures.slice(0, 2).map((f) => (
            <figure key={f.figureId} className="overflow-hidden rounded-xl border border-border bg-white">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={asset(`/figures/${f.svg}`)}
                alt={f.caption}
                className="h-auto w-full border-b border-border bg-white object-contain p-2"
                loading="lazy"
              />
              <figcaption className="px-3 py-2 text-[12px] leading-5 text-muted-foreground">
                <span className="font-bold text-foreground">{f.bookLabel} · ص{f.page}</span> — {f.caption}
              </figcaption>
            </figure>
          ))}
        </div>
      ) : null}
    </section>
  )
}

export function SectionChips({
  sections,
  done,
}: {
  sections: { sectionId: string; title: string }[]
  done: Record<string, number>
}) {
  return (
    <div className="no-scrollbar -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1">
      {sections.map((s, i) => {
        const complete = Boolean(done[s.sectionId])
        return (
          <Link
            key={s.sectionId}
            href={`#${s.sectionId}`}
            className={cn(
              'flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12.5px] font-semibold transition-colors',
              complete
                ? 'border-primary/25 bg-primary-soft text-primary'
                : 'border-border bg-card text-[#4a5a56] hover:border-border-strong',
            )}
          >
            <span className="num opacity-70">{i + 1}</span>
            <span className="max-w-[170px] truncate">{s.title}</span>
            <ArrowLeft className="h-3 w-3 opacity-40" />
          </Link>
        )
      })}
    </div>
  )
}
