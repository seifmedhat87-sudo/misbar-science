'use client'

import type { ReactNode } from 'react'
import { BookOpen, Brain, PenLine, Sparkles } from 'lucide-react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

export function LessonTabs({
  explain,
  read,
  practice,
  summary,
  practiceCount,
}: {
  explain: ReactNode
  read: ReactNode
  practice: ReactNode
  summary: ReactNode
  practiceCount: number
}) {
  return (
    <Tabs defaultValue="explain">
      <TabsList>
        <TabsTrigger value="explain">
          <PenLine className="h-4 w-4" /> الشرح
        </TabsTrigger>
        <TabsTrigger value="read">
          <BookOpen className="h-4 w-4" /> القراءة
        </TabsTrigger>
        <TabsTrigger value="practice">
          <Brain className="h-4 w-4" /> التمارين
          <span className="num rounded-full bg-black/5 px-1.5 text-[11px]">{practiceCount}</span>
        </TabsTrigger>
        <TabsTrigger value="summary">
          <Sparkles className="h-4 w-4" /> الملخص
        </TabsTrigger>
      </TabsList>
      <TabsContent value="explain">{explain}</TabsContent>
      <TabsContent value="read">
        <article className="prose-misbar surface max-w-none p-5 sm:p-8">{read}</article>
      </TabsContent>
      <TabsContent value="practice">{practice}</TabsContent>
      <TabsContent value="summary">{summary}</TabsContent>
    </Tabs>
  )
}
