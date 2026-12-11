'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, ArrowRight, Check, ClipboardCheck, Clock, Flag, Play, Send, Timer } from 'lucide-react'
import type { Question } from '@/lib/content'
import { QUESTION_TYPE_LABEL, type GradeBand } from '@/lib/content'
import { gradeAnswer, isObjective } from '@/lib/grade'
import { clock } from '@/lib/format'
import { progressActions } from '@/lib/progress'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { cn } from '@/lib/utils'
import { ExamResult } from './exam-result'

export interface ExamMeta {
  id: string
  kind: 'section' | 'lesson' | 'unit' | 'mock'
  title: string
  description: string
  durationMinutes: number
  questionCount: number
  totalMarks: number
}

export function ExamRunner({
  exam,
  questions,
  scale,
  backHref,
}: {
  exam: ExamMeta
  questions: Question[]
  scale: GradeBand[]
  backHref: string
}) {
  const [phase, setPhase] = useState<'intro' | 'run' | 'result'>('intro')
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [flags, setFlags] = useState<Record<string, boolean>>({})
  const [index, setIndex] = useState(0)
  const [remaining, setRemaining] = useState(exam.durationMinutes * 60)
  const [elapsed, setElapsed] = useState(0)
  const [confirm, setConfirm] = useState(false)
  const topRef = useRef<HTMLDivElement | null>(null)

  const q = questions[index]
  const answeredCount = questions.filter((item) => (answers[item.id] ?? '').trim().length > 0).length
  const objectiveCount = useMemo(() => questions.filter(isObjective).length, [questions])

  const finish = useCallback(() => {
    const graded = questions.map((item) => ({ q: item, verdict: gradeAnswer(item, answers[item.id]) }))
    const objective = graded.filter((g) => isObjective(g.q))
    const correct = objective.filter((g) => g.verdict === 'correct').length
    const skill: Record<string, { correct: number; total: number }> = {}
    for (const g of objective) {
      const s = (skill[g.q.skill] ??= { correct: 0, total: 0 })
      s.total += 1
      if (g.verdict === 'correct') s.correct += 1
    }
    progressActions.recordAttempt({
      id: `${exam.id}-${Date.now()}`,
      examId: exam.id,
      title: exam.title,
      score: correct,
      total: objective.length,
      at: Date.now(),
      durationSec: elapsed,
      skill,
    })
    setPhase('result')
    setConfirm(false)
    requestAnimationFrame(() => topRef.current?.scrollIntoView({ block: 'start' }))
  }, [answers, elapsed, exam.id, exam.title, questions])

  useEffect(() => {
    if (phase !== 'run') return
    const id = setInterval(() => {
      setRemaining((r) => {
        if (r <= 1) {
          clearInterval(id)
          return 0
        }
        return r - 1
      })
      setElapsed((e) => e + 1)
    }, 1000)
    return () => clearInterval(id)
  }, [phase])

  useEffect(() => {
    if (phase === 'run' && remaining === 0) finish()
  }, [phase, remaining, finish])

  const setAnswer = (value: string) => setAnswers((a) => ({ ...a, [q.id]: value }))

  if (phase === 'intro') {
    return (
      <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6 lg:py-16">
        <Link href={backHref} className="inline-flex items-center gap-1.5 text-[12.5px] text-muted-foreground hover:text-foreground">
          <ArrowRight className="h-3.5 w-3.5" /> رجوع
        </Link>
        <div className="surface mt-4 overflow-hidden">
          <div className="border-b border-border bg-[#fbf9f1] p-6 sm:p-8">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <ClipboardCheck className="h-5 w-5" />
            </span>
            <h1 className="mt-4 font-display text-[25px] font-extrabold leading-snug tracking-tight text-foreground sm:text-[30px]">
              {exam.title}
            </h1>
            <p className="mt-2 text-[14px] leading-7 text-[#3d4b47]">{exam.description}</p>
          </div>
          <div className="grid grid-cols-3 divide-x divide-x-reverse divide-border border-b border-border">
            {[
              { icon: ClipboardCheck, label: 'أسئلة', value: String(questions.length) },
              { icon: Clock, label: 'دقائق', value: String(exam.durationMinutes) },
              { icon: Timer, label: 'درجات', value: String(exam.totalMarks) },
            ].map((s) => (
              <div key={s.label} className="flex flex-col items-center gap-1 py-4">
                <s.icon className="h-4 w-4 text-muted-foreground" />
                <span className="num font-display text-[19px] font-extrabold text-foreground">{s.value}</span>
                <span className="text-[11px] font-semibold text-muted-foreground">{s.label}</span>
              </div>
            ))}
          </div>
          <div className="p-6 sm:p-8">
            <ul className="space-y-2 text-[13px] leading-7 text-[#3d4b47]">
              <li className="flex gap-2">
                <Check className="mt-1.5 h-3.5 w-3.5 shrink-0 text-ok" />
                التصحيح فوري بعد التسليم، مع الإجابة الصحيحة وشرح لكل سؤال.
              </li>
              <li className="flex gap-2">
                <Check className="mt-1.5 h-3.5 w-3.5 shrink-0 text-ok" />
                <span>
                  <span className="num">{objectiveCount}</span> سؤالًا تُصحَّح تلقائيًا، والباقي مقالي تراجعه بنفسك مقابل النموذج.
                </span>
              </li>
              <li className="flex gap-2">
                <Check className="mt-1.5 h-3.5 w-3.5 shrink-0 text-ok" />
                يمكنك التنقل بين الأسئلة وتعليم السؤال للمراجعة قبل التسليم.
              </li>
            </ul>
            <Button size="lg" className="mt-6 w-full sm:w-auto" onClick={() => setPhase('run')}>
              <Play className="h-4 w-4 fill-current" /> ابدأ الآن
            </Button>
          </div>
        </div>
      </div>
    )
  }

  if (phase === 'result') {
    return (
      <div ref={topRef} className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:py-10">
        <ExamResult
          title={exam.title}
          questions={questions}
          answers={answers}
          elapsed={elapsed}
          scale={scale}
          onRestart={() => {
            setAnswers({})
            setFlags({})
            setIndex(0)
            setRemaining(exam.durationMinutes * 60)
            setElapsed(0)
            setPhase('intro')
          }}
        />
      </div>
    )
  }

  const low = remaining <= 120

  return (
    <div className="mx-auto max-w-3xl px-4 pb-28 pt-4 sm:px-6 lg:pb-10">
      <div className="sticky top-[57px] z-30 -mx-4 mb-4 border-b border-border bg-background/95 px-4 py-2.5 backdrop-blur lg:top-0 lg:-mx-6 lg:px-6">
        <div className="flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-[12.5px] font-bold text-foreground">{exam.title}</p>
            <div className="mt-1 flex items-center gap-2">
              <Progress value={(answeredCount / questions.length) * 100} height={4} className="max-w-[180px]" />
              <span className="num text-[11px] text-muted-foreground">
                {answeredCount}/{questions.length}
              </span>
            </div>
          </div>
          <span
            className={cn(
              'num flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[12.5px] font-bold',
              low ? 'border-[#f0d3ca] bg-[#fbeae6] text-err' : 'border-border bg-card text-foreground',
            )}
            aria-live="polite"
          >
            <Clock className="h-3.5 w-3.5" /> {clock(remaining)}
          </span>
          <Button size="sm" onClick={() => setConfirm(true)} className="shrink-0">
            <Send className="h-3.5 w-3.5" /> تسليم
          </Button>
        </div>
      </div>

      <div className="no-scrollbar -mx-1 mb-4 flex gap-1 overflow-x-auto px-1">
        {questions.map((item, i) => {
          const done = (answers[item.id] ?? '').trim().length > 0
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`سؤال ${i + 1}`}
              className={cn(
                'num relative h-8 w-8 shrink-0 rounded-lg border text-[11.5px] font-bold transition-colors',
                i === index && 'border-primary bg-primary text-primary-foreground',
                i !== index && done && 'border-primary/25 bg-primary-soft text-primary',
                i !== index && !done && 'border-border bg-card text-muted-foreground',
              )}
            >
              {i + 1}
              {flags[item.id] ? <span className="absolute -right-0.5 -top-0.5 h-1.5 w-1.5 rounded-full bg-accent" /> : null}
            </button>
          )
        })}
      </div>

      {q ? (
        <div className="surface p-4 sm:p-6">
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge variant="primary">
              سؤال <span className="num">{index + 1}</span> من <span className="num">{questions.length}</span>
            </Badge>
            <Badge variant="outline">{QUESTION_TYPE_LABEL[q.type]}</Badge>
            <span className="num ms-auto text-[11.5px] text-muted-foreground">ص{q.pageRef}</span>
            <button
              type="button"
              onClick={() => setFlags((f) => ({ ...f, [q.id]: !f[q.id] }))}
              className={cn(
                'flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11.5px] font-semibold transition-colors',
                flags[q.id] ? 'border-accent bg-accent-soft text-accent' : 'border-border text-muted-foreground hover:border-border-strong',
              )}
            >
              <Flag className="h-3 w-3" /> للمراجعة
            </button>
          </div>

          <p className="mt-3 text-[16.5px] font-semibold leading-8 text-foreground">{q.question}</p>

          <div className="mt-4">
            {q.options?.length ? (
              <div className="grid gap-2">
                {q.options.map((opt, i) => {
                  const picked = answers[q.id] === opt
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setAnswer(opt)}
                      className={cn(
                        'flex items-center gap-3 rounded-xl border px-3.5 py-2.5 text-right text-[14.5px] transition-colors',
                        picked ? 'border-primary bg-primary-soft text-[#0b3f39]' : 'border-border hover:border-border-strong hover:bg-muted/50',
                      )}
                    >
                      <span
                        className={cn(
                          'num flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-[11.5px] font-bold',
                          picked ? 'border-primary bg-primary text-primary-foreground' : 'border-border text-muted-foreground',
                        )}
                      >
                        {i + 1}
                      </span>
                      <span>{opt}</span>
                    </button>
                  )
                })}
              </div>
            ) : q.type === 'true_false' ? (
              <div className="grid grid-cols-2 gap-2">
                {['صح', 'خطأ'].map((opt) => {
                  const picked = answers[q.id] === opt
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setAnswer(opt)}
                      className={cn(
                        'rounded-xl border py-3 text-[15px] font-bold transition-colors',
                        picked ? 'border-primary bg-primary-soft text-primary' : 'border-border hover:border-border-strong',
                      )}
                    >
                      {opt}
                    </button>
                  )
                })}
              </div>
            ) : (
              <div className="space-y-2">
                <textarea
                  value={answers[q.id] ?? ''}
                  onChange={(e) => setAnswer(e.target.value)}
                  rows={q.type === 'short_answer' || q.type === 'justify' || q.type === 'compare' || q.type === 'what_if' ? 4 : 2}
                  placeholder={q.type === 'calculation' ? 'اكتب الناتج مع الوحدة…' : 'اكتب إجابتك…'}
                  className="w-full resize-y rounded-xl border border-border bg-card-2 px-3.5 py-2.5 text-[14.5px] leading-7 outline-none transition-colors focus:border-primary"
                />
                {!isObjective(q) ? (
                  <p className="text-[11.5px] text-muted-foreground">
                    سؤال مقالي — تُقيَّم بمراجعتك للنموذج بعد التسليم.
                  </p>
                ) : null}
              </div>
            )}
          </div>

          <div className="mt-5 flex items-center justify-between gap-2 border-t border-border pt-4">
            <Button variant="ghost" size="sm" onClick={() => setIndex((i) => Math.max(0, i - 1))} disabled={index === 0}>
              <ArrowRight className="h-4 w-4" /> السابق
            </Button>
            {index < questions.length - 1 ? (
              <Button size="sm" onClick={() => setIndex((i) => Math.min(questions.length - 1, i + 1))}>
                التالي <ArrowLeft className="h-4 w-4" />
              </Button>
            ) : (
              <Button size="sm" variant="accent" onClick={() => setConfirm(true)}>
                <Send className="h-3.5 w-3.5" /> تسليم الاختبار
              </Button>
            )}
          </div>
        </div>
      ) : null}

      {confirm ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0b1f1d]/45 p-4 backdrop-blur-sm">
          <div className="animate-fade-up w-full max-w-sm rounded-2xl border border-border bg-card p-5 shadow-lift">
            <h3 className="font-display text-[17px] font-bold text-foreground">تسليم الاختبار؟</h3>
            <p className="mt-1.5 text-[13px] leading-6 text-muted-foreground">
              أجبت عن <span className="num font-semibold text-foreground">{answeredCount}</span> من{' '}
              <span className="num">{questions.length}</span> سؤالًا. بعد التسليم تظهر النتيجة والشرح.
            </p>
            <div className="mt-4 flex items-center justify-end gap-2">
              <Button variant="ghost" size="sm" onClick={() => setConfirm(false)}>
                أكمل الحل
              </Button>
              <Button size="sm" onClick={finish}>
                <Check className="h-3.5 w-3.5" /> تسليم
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
