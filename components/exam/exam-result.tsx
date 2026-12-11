'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, Check, RotateCcw, X } from 'lucide-react'
import type { Question } from '@/lib/content'
import { DIFFICULTY_LABEL, QUESTION_TYPE_LABEL, type GradeBand } from '@/lib/content'
import { gradeAnswer, isObjective } from '@/lib/grade'
import { clock } from '@/lib/format'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { cn } from '@/lib/utils'

export function ExamResult({
  title,
  questions,
  answers,
  elapsed,
  scale,
  onRestart,
}: {
  title: string
  questions: Question[]
  answers: Record<string, string>
  elapsed: number
  scale: GradeBand[]
  onRestart: () => void
}) {
  const [open, setOpen] = useState<Record<string, boolean>>({})
  const [selfGrade, setSelfGrade] = useState<Record<string, 'correct' | 'partial' | 'wrong'>>({})

  const graded = useMemo(
    () =>
      questions.map((q) => ({
        q,
        response: answers[q.id] ?? '',
        verdict: gradeAnswer(q, answers[q.id]),
      })),
    [questions, answers],
  )

  const objective = graded.filter((g) => isObjective(g.q))
  const correct = objective.filter((g) => g.verdict === 'correct').length
  const wrong = objective.filter((g) => g.verdict === 'wrong' && g.response).length
  const skipped = objective.filter((g) => !g.response).length
  const openQs = graded.filter((g) => !isObjective(g.q))
  const pct = objective.length ? Math.round((correct / objective.length) * 100) : 0

  const band = scale.find((b) => pct >= b.min) ?? scale[scale.length - 1]

  const bySkill = useMemo(() => {
    const map = new Map<string, { correct: number; total: number }>()
    for (const g of objective) {
      const cur = map.get(g.q.skill) ?? { correct: 0, total: 0 }
      cur.total += 1
      if (g.verdict === 'correct') cur.correct += 1
      map.set(g.q.skill, cur)
    }
    return Array.from(map.entries())
  }, [objective])

  const wrongList = graded.filter((g) => g.verdict === 'wrong' && isObjective(g.q))

  return (
    <div className="space-y-5">
      <div className="surface overflow-hidden">
        <div className="grid gap-6 p-5 sm:grid-cols-[auto_1fr] sm:items-center sm:p-7">
          <div className="mx-auto sm:mx-0">
            <ScoreRing value={pct} />
          </div>
          <div className="text-center sm:text-right">
            <span className="eyebrow">نتيجة {title}</span>
            <h1 className="mt-1 font-display text-[26px] font-extrabold tracking-tight text-foreground sm:text-[30px]">
              {band?.label}
            </h1>
            <p className="mt-1.5 text-[13.5px] leading-7 text-[#3d4b47]">{band?.advice}</p>
            <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5 sm:justify-start">
              <Badge variant="ok">
                <span className="num">{correct}</span> صحيحة
              </Badge>
              <Badge variant="err">
                <span className="num">{wrong}</span> خاطئة
              </Badge>
              <Badge variant="default">
                <span className="num">{skipped}</span> بدون إجابة
              </Badge>
              {openQs.length ? (
                <Badge variant="gold">
                  <span className="num">{openQs.length}</span> مقالية للمراجعة
                </Badge>
              ) : null}
              <Badge variant="outline">
                الزمن <span className="num">{clock(elapsed)}</span>
              </Badge>
            </div>
            <p className="mt-3 text-[11.5px] leading-6 text-muted-foreground">
              النتيجة محسوبة على <span className="num">{objective.length}</span> سؤالًا موضوعيًا من أصل{' '}
              <span className="num">{questions.length}</span>. الأسئلة المقالية تُقيَّم بمراجعتك للنموذج أدناه.
            </p>
          </div>
        </div>

        {bySkill.length > 1 ? (
          <div className="grid gap-3 border-t border-border bg-[#fcfbf6] p-5 sm:grid-cols-2 sm:p-6">
            {bySkill.map(([skill, s]) => (
              <div key={skill}>
                <div className="flex items-center justify-between text-[12.5px]">
                  <span className="font-semibold text-foreground">{skill}</span>
                  <span className="num text-muted-foreground">
                    {s.correct}/{s.total}
                  </span>
                </div>
                <Progress
                  value={(s.correct / s.total) * 100}
                  className="mt-1.5"
                  height={5}
                  tone={s.correct / s.total >= 0.7 ? 'ok' : 'accent'}
                />
              </div>
            ))}
          </div>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Button onClick={onRestart}>
          <RotateCcw className="h-4 w-4" /> أعد الاختبار
        </Button>
        {wrongList.length ? (
          <Button variant="secondary" onClick={() => setOpen(Object.fromEntries(wrongList.map((g) => [g.q.id, true])))}>
            اعرض أخطائي فقط
          </Button>
        ) : null}
        <Button asChild variant="ghost">
          <Link href="/exams">
            كل الاختبارات <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
      </div>

      <div className="space-y-2">
        {graded.map((g, i) => {
          const expanded = open[g.q.id] ?? false
          const obj = isObjective(g.q)
          const verdict = g.verdict
          const sg = selfGrade[g.q.id]
          return (
            <div
              key={g.q.id}
              className={cn(
                'surface overflow-hidden',
                obj && verdict === 'correct' && 'border-[#cfe3d8]',
                obj && verdict === 'wrong' && g.response && 'border-[#f0d3ca]',
              )}
            >
              <button
                type="button"
                onClick={() => setOpen((o) => ({ ...o, [g.q.id]: !expanded }))}
                className="flex w-full items-start gap-3 p-3.5 text-right sm:p-4"
              >
                <span
                  className={cn(
                    'num mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11.5px] font-bold',
                    obj && verdict === 'correct' && 'bg-[#e6f2ec] text-ok',
                    obj && verdict === 'wrong' && g.response && 'bg-[#fbeae6] text-err',
                    (!g.response || !obj) && 'bg-muted text-muted-foreground',
                  )}
                >
                  {obj && verdict === 'correct' ? <Check className="h-3.5 w-3.5" /> : obj && g.response ? <X className="h-3.5 w-3.5" /> : i + 1}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="line-clamp-2 block text-[14px] font-semibold leading-7 text-foreground">
                    {g.q.question}
                  </span>
                  <span className="mt-1 flex flex-wrap items-center gap-1.5">
                    <Badge variant="outline">{QUESTION_TYPE_LABEL[g.q.type]}</Badge>
                    <Badge variant="default">{DIFFICULTY_LABEL[g.q.difficulty]}</Badge>
                    {!obj ? <Badge variant="gold">مقالي</Badge> : null}
                    {sg ? (
                      <Badge variant={sg === 'correct' ? 'ok' : sg === 'partial' ? 'gold' : 'err'}>
                        تقييمك: {sg === 'correct' ? 'صحيحة' : sg === 'partial' ? 'جزئية' : 'خاطئة'}
                      </Badge>
                    ) : null}
                  </span>
                </span>
              </button>

              {expanded ? (
                <div className="border-t border-border bg-[#fcfbf6] p-3.5 text-[13px] leading-7 sm:p-4">
                  {g.response ? (
                    <p className="text-[#3d4b47]">
                      <span className="font-bold text-foreground">إجابتك: </span>
                      {g.response}
                    </p>
                  ) : (
                    <p className="text-muted-foreground">لم تُجب عن هذا السؤال.</p>
                  )}
                  <p className="mt-1.5 text-[#1f4234]">
                    <span className="font-bold">الإجابة الصحيحة: </span>
                    {g.q.answer}
                  </p>
                  {g.q.explanation ? (
                    <p className="mt-1.5 border-t border-border pt-1.5 text-[12.5px] text-muted-foreground">
                      {g.q.explanation}
                    </p>
                  ) : null}
                  {!obj ? (
                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      <span className="text-[12px] font-semibold text-foreground">قيّم إجابتك:</span>
                      {(['correct', 'partial', 'wrong'] as const).map((v) => (
                        <button
                          key={v}
                          type="button"
                          onClick={() => setSelfGrade((s) => ({ ...s, [g.q.id]: v }))}
                          className={cn(
                            'rounded-full border px-2.5 py-1 text-[11.5px] font-semibold transition-colors',
                            sg === v
                              ? 'border-primary bg-primary text-primary-foreground'
                              : 'border-border bg-card text-muted-foreground hover:border-border-strong',
                          )}
                        >
                          {v === 'correct' ? 'مطابقة' : v === 'partial' ? 'جزئية' : 'ناقصة'}
                        </button>
                      ))}
                    </div>
                  ) : null}
                  <p className="num mt-2 text-[11px] text-muted-foreground">المصدر: ص{g.q.pageRef}</p>
                </div>
              ) : null}
            </div>
          )
        })}
      </div>
    </div>
  )
}

function ScoreRing({ value }: { value: number }) {
  const r = 46
  const c = 2 * Math.PI * r
  const offset = c - (Math.min(100, Math.max(0, value)) / 100) * c
  return (
    <div className="relative h-[124px] w-[124px]">
      <svg viewBox="0 0 110 110" className="h-full w-full -rotate-90">
        <circle cx="55" cy="55" r={r} fill="none" stroke="#e9e3d4" strokeWidth="9" />
        <circle
          cx="55"
          cy="55"
          r={r}
          fill="none"
          stroke="var(--primary)"
          strokeWidth="9"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 1s cubic-bezier(.22,1,.36,1)' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="num font-display text-[27px] font-extrabold leading-none text-foreground">{value}%</span>
        <span className="mt-1 text-[10.5px] font-semibold text-muted-foreground">النتيجة</span>
      </div>
    </div>
  )
}
