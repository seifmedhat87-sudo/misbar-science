import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, ChevronLeft, Clock, FileText, HelpCircle } from 'lucide-react'

import {
  DIFFICULTY_LABEL,
  QUESTION_TYPE_LABEL,
  getAudioDuration,
  getLesson,
  getLessonExam,
  getLessonQuestions,
  getLessonSections,
  getLessons,
  getQuestion,
} from '@/lib/content'
import { LESSON_MDX } from '@/content/lessons/mdx'
import { LessonTabs } from '@/components/lesson/lesson-tabs'
import { ExplainTab, type SectionBundle } from '@/components/lesson/explain-tab'
import { PracticeDeck } from '@/components/lesson/practice-deck'
import { Flashcards } from '@/components/lesson/flashcards'
import { ProgressLine } from '@/components/lesson/progress-line'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { arabicOrdinal } from '@/lib/format'

export function generateStaticParams() {
  return getLessons().map((l) => ({ lessonId: l.lessonId }))
}

export async function generateMetadata({ params }: { params: Promise<{ lessonId: string }> }): Promise<Metadata> {
  const { lessonId } = await params
  const lesson = getLesson(lessonId)
  if (!lesson) return { title: 'درس غير موجود' }
  return {
    title: `الدرس ${lesson.lessonId} — ${lesson.title}`,
    description: lesson.learningObjectives[0],
  }
}

export default async function LessonPage({ params }: { params: Promise<{ lessonId: string }> }) {
  const { lessonId } = await params
  const lesson = getLesson(lessonId)
  if (!lesson) notFound()

  const rawSections = getLessonSections(lessonId)
  const questions = getLessonQuestions(lessonId)
  const exam = getLessonExam(lessonId)
  const Read = LESSON_MDX[String(lesson.lessonNumber).padStart(2, '0')]
  const nextLesson = getLessons()[lesson.order]

  const bundles: SectionBundle[] = rawSections.map((s) => {
    const boardQuestions: SectionBundle['boardQuestions'] = {}
    for (const event of s.script?.timeline ?? []) {
      if (event.questionId) {
        const q = getQuestion(event.questionId)
        if (q) boardQuestions[event.questionId] = q
      }
    }
    return {
      section: {
        sectionId: s.sectionId,
        title: s.title,
        pageRef: s.pageRef,
        durationMinutes: s.durationMinutes,
        objective: s.objective,
        opener: s.opener,
        steps: s.steps,
      },
      script: s.script,
      duration: (s.script && getAudioDuration(s.script.videoId)) || s.script?.estimatedDuration || 60,
      boardQuestions,
      figures: s.figures,
    }
  })

  const byDifficulty = { easy: 0, medium: 0, hard: 0 } as Record<string, number>
  for (const q of questions) byDifficulty[q.difficulty] += 1

  const summary = lesson.summary as { mustMemorize?: string[]; mustUnderstand?: string[] }

  return (
    <div className="mx-auto max-w-page px-4 pb-16 pt-6 sm:px-6 lg:px-8 lg:pt-10">
      <nav className="flex items-center gap-1.5 text-[12.5px] text-muted-foreground" aria-label="مسار التنقل">
        <Link href="/" className="hover:text-foreground">
          الرئيسية
        </Link>
        <ChevronLeft className="h-3.5 w-3.5 opacity-50" />
        <Link href="/lessons" className="hover:text-foreground">
          الدروس
        </Link>
        <ChevronLeft className="h-3.5 w-3.5 opacity-50" />
        <span className="num text-foreground">{lesson.lessonId}</span>
      </nav>

      <header className="mt-4 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <span className="eyebrow">الدرس {arabicOrdinal(lesson.lessonNumber)}</span>
          <h1 className="mt-1.5 font-display text-[27px] font-extrabold leading-tight tracking-tight text-foreground sm:text-[34px]">
            {lesson.title}
          </h1>
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-[12.5px] text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <FileText className="h-3.5 w-3.5" />
              <span className="num whitespace-nowrap" dir="ltr">
                ص {lesson.pageRange.from}–{lesson.pageRange.to}
              </span>
            </span>
            <span className="flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5" />
              <span className="num">{lesson.estimatedMinutes}</span> دقيقة
            </span>
            <span className="flex items-center gap-1.5">
              <HelpCircle className="h-3.5 w-3.5" />
              <span className="num">{questions.length}</span> سؤالًا
            </span>
            <span className="num">{lesson.sections.length} أقسام</span>
          </div>
        </div>
        <div className="shrink-0">
          <ProgressLine lessonId={lessonId} sectionIds={lesson.sections.map((s) => s.sectionId)} />
        </div>
      </header>

      <div className="mt-7">
        <LessonTabs
          practiceCount={questions.length}
          explain={
            <ExplainTab
              lessonId={lessonId}
              sections={bundles}
              exam={
                exam
                  ? {
                      id: exam.id,
                      title: exam.title,
                      questionCount: exam.questionCount,
                      durationMinutes: exam.durationMinutes,
                    }
                  : undefined
              }
            />
          }
          read={Read ? <Read /> : <p>لا يوجد نص قراءة لهذا الدرس.</p>}
          practice={<PracticeDeck questions={questions} />}
          summary={
            <div className="space-y-6">
              {summary.mustMemorize?.length ? (
                <section className="surface p-5 sm:p-6">
                  <h3 className="font-display text-[17px] font-bold text-foreground">لازم تحفظه</h3>
                  <ul className="mt-3 space-y-2">
                    {summary.mustMemorize.map((item, i) => (
                      <li key={i} className="flex gap-2.5 text-[14px] leading-7 text-[#3d4b47]">
                        <span className="num mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary-soft text-[12px] font-bold text-primary">
                          {i + 1}
                        </span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </section>
              ) : null}

              {summary.mustUnderstand?.length ? (
                <section className="surface p-5 sm:p-6">
                  <h3 className="font-display text-[17px] font-bold text-foreground">لازم تفهمه</h3>
                  <ul className="mt-3 space-y-2">
                    {summary.mustUnderstand.map((item, i) => (
                      <li key={i} className="flex gap-2.5 text-[14px] leading-7 text-[#3d4b47]">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </section>
              ) : null}

              <section className="surface p-5 sm:p-6">
                <h3 className="font-display text-[17px] font-bold text-foreground">المصطلحات</h3>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {lesson.keyTerms.map((t) => (
                    <div key={t.term} className="rounded-xl border border-border bg-card-2 p-3">
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="text-[14px] font-bold text-foreground">{t.term}</h4>
                        <span className="num shrink-0 text-[12px] text-muted-foreground">ص{t.pageRef}</span>
                      </div>
                      <p className="mt-1 text-[12.5px] leading-6 text-[#4a5a56]">{t.definition}</p>
                    </div>
                  ))}
                </div>
              </section>

              {lesson.flashcards.length ? (
                <section className="surface p-5 sm:p-6">
                  <h3 className="font-display text-[17px] font-bold text-foreground">بطاقات المراجعة</h3>
                  <p className="mb-3 mt-0.5 text-[12.5px] text-muted-foreground">اقلب البطاقة لترى الإجابة.</p>
                  <Flashcards cards={lesson.flashcards} />
                </section>
              ) : null}

              <div className="flex flex-wrap gap-1.5">
                {Object.entries(byDifficulty)
                  .filter(([, n]) => n > 0)
                  .map(([d, n]) => (
                    <Badge key={d} variant={d === 'hard' ? 'err' : d === 'medium' ? 'gold' : 'ok'}>
                      {DIFFICULTY_LABEL[d]} · <span className="num">{n}</span>
                    </Badge>
                  ))}
                {Array.from(new Set(questions.map((q) => q.type))).map((t) => (
                  <Badge key={t} variant="outline">
                    {QUESTION_TYPE_LABEL[t]}
                  </Badge>
                ))}
              </div>
            </div>
          }
        />
      </div>

      <div className="mt-10 flex items-center justify-between border-t border-border pt-5">
        <Button asChild variant="ghost" size="sm">
          <Link href="/lessons">
            <ArrowLeft className="h-4 w-4 rotate-180" /> كل الدروس
          </Link>
        </Button>
        {nextLesson ? (
          <Button asChild variant="secondary" size="sm">
            <Link href={`/lessons/${nextLesson.lessonId}`}>الدرس التالي</Link>
          </Button>
        ) : null}
      </div>
    </div>
  )
}
