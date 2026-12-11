'use client'

import Link from 'next/link'
import { ArrowLeft, Play } from 'lucide-react'
import { lastVisited, useProgress } from '@/lib/progress'
import { Button } from '@/components/ui/button'

export function HeroCta({ lessons }: { lessons: { id: string; sections: string[] }[] }) {
  const progress = useProgress()
  const ordered = lessons.flatMap((l) => l.sections)
  const last = lastVisited(progress, ordered)
  const started = Object.keys(progress.sections).length > 0

  let href = `/lessons/${lessons[0]?.id ?? ''}`
  if (last) {
    const owner = lessons.find((l) => l.sections.includes(last))
    if (owner) href = `/lessons/${owner.id}#${last}`
  } else if (started) {
    const firstOpen = lessons.find((l) => l.sections.some((s) => !progress.sections[s]))
    if (firstOpen) href = `/lessons/${firstOpen.id}`
  }

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <Button asChild size="lg">
        <Link href={href}>
          <Play className="h-4 w-4 fill-current" />
          {started ? 'أكمل من حيث توقفت' : 'ابدأ الدرس الأول'}
        </Link>
      </Button>
      <Button asChild size="lg" variant="secondary">
        <Link href="/exams/unit">
          الاختبار الشامل <ArrowLeft className="h-4 w-4" />
        </Link>
      </Button>
    </div>
  )
}
