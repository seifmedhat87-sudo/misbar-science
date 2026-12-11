'use client'

import { Progress } from '@/components/ui/progress'
import { lessonCompletion, useProgress } from '@/lib/progress'

export function ProgressLine({ lessonId, sectionIds }: { lessonId: string; sectionIds: string[] }) {
  const progress = useProgress()
  const c = lessonCompletion(progress, lessonId, sectionIds)
  return (
    <div className="flex items-center gap-2.5">
      <Progress value={c.total ? (c.done / c.total) * 100 : 0} className="w-24 sm:w-32" height={5} />
      <span className="num whitespace-nowrap text-[12px] font-semibold text-muted-foreground">
        {c.done} من {c.total} أقسام
      </span>
    </div>
  )
}
