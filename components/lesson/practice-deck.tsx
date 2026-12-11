'use client'

import { useMemo, useState } from 'react'
import { Check, ChevronLeft, ChevronRight, RotateCcw, X } from 'lucide-react'
import type { Question } from '@/lib/content'
import { DIFFICULTY_LABEL, QUESTION_TYPE_LABEL } from '@/lib/content'
import { gradeAnswer, isObjective, normalize } from '@/lib/grade'
import { progressActions } from '@/lib/progress'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { cn } from '@/lib/utils'

export function PracticeDeck({ questions }: { questions: Question[] }) {
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [revealed, setRevealed] = useState<Record<string, boolean>>({})
  const q = questions[index]
  const answered = q ? answers[q.id] : undefined
  const isRevealed = q ? Boolean(revealed[q.id]) : false
  const verdict = useMemo(() => (q && answered ? gradeAnswer(q, answered) : null), [q, answered])

  if (!q) {
    return (
      <div className="surface p-6 text-center text-[14px] text-muted-foreground">
        لا توجد أسئلة في هذا الدرس.
      </div>
    )
  }

  const setAnswer = (value: string) => {
    setAnswers((a) => ({ ...a, [q.id]: value }))
    if (isObjective(q)) {
      setRevealed((r) => ({ ...r, [q.id]: true }))
      progressActions.recordAnswer(q.id, gradeAnswer(q, value) === 'correct')
    }
  }

  const reveal = () => {
    setRevealed((r) => ({ ...r, [q.id]: true }))
  }

  const go = (delta: number) => {
    setIndex((i) => Math.max(0, Math.min(questions.length - 1, i + delta)))
  }

  const options = q.options?.length ? q.options : q.type === 'true_false' ? ['صح', 'خطأ'] : null

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Progress value={((index + 1) / questions.length) * 100} className="flex-1" height={5} />
        <span className="num shrink-0 text-[12.5px] font-semibold text-muted-foreground">
          {index + 1} / {questions.length}
        </span>
      </div>

      <div className="surface p-4 sm:p-6">
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge variant="primary">{QUESTION_TYPE_LABEL[q.type]}</Badge>
          <Badge variant={q.difficulty === 'hard' ? 'err' : q.difficulty === 'medium' ? 'gold' : 'ok'}>
            {DIFFICULTY_LABEL[q.difficulty]}
          </Badge>
          <Badge variant="outline">{q.skill}</Badge>
          <span className="num ms-auto text-[12px] text-muted-foreground">ص{q.pageRef}</span>
        </div>

        <p className="mt-3 text-[16.5px] font-semibold leading-8 text-foreground">{q.question}</p>

        {options ? (
          <div className="mt-4 grid gap-2">
            {options.map((opt) => {
              const picked = answered === opt
              const right = normalize(opt) === normalize(q.answer)
              const show = isRevealed
              return (
                <button
                  key={opt}
                  type="button"
                  disabled={show}
                  onClick={() => setAnswer(opt)}
                  className={cn(
                    'flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-right text-[14.5px] transition-colors',
                    show && right && 'border-ok bg-[#eef6f1] text-[#1f4234]',
                    show && picked && !right && 'border-err bg-[#fbeeea] text-[#7c2a1d]',
                    !show && 'border-border hover:border-border-strong hover:bg-muted/50',
                    show && !right && !picked && 'text-muted-foreground',
                  )}
                >
                  <span>{opt}</span>
                  {show && right ? <Check className="h-4 w-4 shrink-0 text-ok" /> : null}
                  {show && picked && !right ? <X className="h-4 w-4 shrink-0 text-err" /> : null}
                </button>
              )
            })}
          </div>
        ) : (
          <div className="mt-4 space-y-2">
            <textarea
              value={answered ?? ''}
              onChange={(e) => setAnswer(e.target.value)}
              rows={3}
              placeholder="اكتب إجابتك هنا…"
              className="w-full resize-y rounded-xl border border-border bg-card-2 px-3.5 py-2.5 text-[14.5px] leading-7 outline-none transition-colors focus:border-primary"
            />
            {!isRevealed ? (
              <Button size="sm" variant="secondary" onClick={reveal} disabled={!answered}>
                أظهر الإجابة النموذجية
              </Button>
            ) : null}
          </div>
        )}

        {isRevealed ? (
          <div className="mt-4 rounded-xl border border-[#cfe3d8] bg-[#f2f8f4] px-3.5 py-3">
            <div className="flex items-center gap-1.5 text-[12.5px] font-bold text-ok">
              {verdict === 'correct' ? <Check className="h-3.5 w-3.5" /> : <span className="text-accent">الإجابة النموذجية</span>}
            </div>
            <p className="mt-1 text-[14px] leading-7 text-[#1f4234]">{q.answer}</p>
            {q.explanation ? (
              <p className="mt-1.5 border-t border-[#dbeade] pt-1.5 text-[12.5px] leading-6 text-[#3d6a55]">
                {q.explanation}
              </p>
            ) : null}
          </div>
        ) : null}

        <div className="mt-5 flex items-center justify-between gap-2">
          <Button variant="ghost" size="sm" onClick={() => go(-1)} disabled={index === 0}>
            <ChevronRight className="h-4 w-4" /> السابق
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setAnswers({})
              setRevealed({})
              setIndex(0)
            }}
          >
            <RotateCcw className="h-3.5 w-3.5" /> من جديد
          </Button>
          <Button size="sm" onClick={() => go(1)} disabled={index >= questions.length - 1}>
            التالي <ChevronLeft className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}
