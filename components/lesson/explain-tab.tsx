'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { ArrowLeft, ClipboardCheck } from 'lucide-react'
import type { Figure, LessonSection, Question, WhiteboardScript } from '@/lib/content'
import { lessonCompletion, progressActions, useProgress } from '@/lib/progress'
import { SectionChips, SectionPlayer } from './section-player'
import { Button } from '@/components/ui/button'

export interface SectionBundle {
  section: LessonSection
  script?: WhiteboardScript
  duration: number
  boardQuestions: Record<string, Question>
  figures: Figure[]
}

export function ExplainTab({
  lessonId,
  sections,
  exam,
}: {
  lessonId: string
  sections: SectionBundle[]
  exam?: { id: string; title: string; questionCount: number; durationMinutes: number }
}) {
  const progress = useProgress()
  const ids = sections.map((s) => s.section.sectionId)
  const completion = lessonCompletion(progress, lessonId, ids)

  useEffect(() => {
    if (completion.complete) progressActions.lessonDone(lessonId)
  }, [completion.complete, lessonId])

  return (
    <div className="space-y-8">
      <SectionChips sections={sections.map((s) => s.section)} done={progress.sections} />

      <div className="space-y-12">
        {sections.map((bundle, i) => (
          <SectionPlayer
            key={bundle.section.sectionId}
            index={i + 1}
            section={bundle.section}
            script={bundle.script}
            duration={bundle.duration}
            boardQuestions={bundle.boardQuestions}
            figures={bundle.figures}
            completed={Boolean(progress.sections[bundle.section.sectionId])}
            onComplete={() => progressActions.sectionDone(bundle.section.sectionId)}
          />
        ))}
      </div>

      {exam ? (
        <div className="surface flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
              <ClipboardCheck className="h-5 w-5" />
            </span>
            <div>
              <h3 className="font-display text-[17px] font-bold text-foreground">اختبر فهمك للدرس</h3>
              <p className="mt-0.5 text-[13px] text-muted-foreground">
                {exam.title} · <span className="num">{exam.questionCount}</span> سؤالًا ·{' '}
                <span className="num">{exam.durationMinutes}</span> دقيقة
              </p>
            </div>
          </div>
          <Button asChild size="md" className="shrink-0">
            <Link href={`/exams/${exam.id}`}>
              ابدأ اختبار الدرس <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      ) : null}
    </div>
  )
}
