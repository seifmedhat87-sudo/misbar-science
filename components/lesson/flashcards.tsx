'use client'

import { useState } from 'react'
import { ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react'
import type { Flashcard } from '@/lib/content'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export function Flashcards({ cards }: { cards: Flashcard[] }) {
  const [index, setIndex] = useState(0)
  const [flipped, setFlipped] = useState(false)
  if (!cards.length) return null
  const card = cards[index]

  const go = (delta: number) => {
    setFlipped(false)
    setIndex((i) => (i + delta + cards.length) % cards.length)
  }

  return (
    <div className="space-y-3">
      <button
        type="button"
        onClick={() => setFlipped((f) => !f)}
        className={cn(
          'relative flex min-h-[190px] w-full flex-col items-center justify-center gap-3 rounded-2xl border p-6 text-center transition-colors',
          flipped ? 'border-primary/30 bg-primary-soft' : 'border-border bg-card hover:border-border-strong',
        )}
        aria-live="polite"
      >
        <span className="eyebrow">{flipped ? 'الإجابة' : 'بطاقة مراجعة'}</span>
        <span className="max-w-xl font-display text-[19px] font-bold leading-8 text-foreground">
          {flipped ? card.back : card.front}
        </span>
        <span className="num text-[11.5px] text-muted-foreground">
          {flipped ? 'اضغط للعودة للسؤال' : 'اضغط لكشف الإجابة'} · ص{card.pageRef}
        </span>
      </button>
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="sm" onClick={() => go(-1)}>
          <ChevronRight className="h-4 w-4" /> السابقة
        </Button>
        <span className="num flex items-center gap-2 text-[12.5px] text-muted-foreground">
          <RotateCcw className="h-3.5 w-3.5" />
          {index + 1} / {cards.length}
        </span>
        <Button variant="ghost" size="sm" onClick={() => go(1)}>
          التالية <ChevronLeft className="h-4 w-4" />
        </Button>
      </div>
    </div>
  )
}
