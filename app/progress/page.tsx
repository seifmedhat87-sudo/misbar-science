import type { Metadata } from 'next'
import { getLessons, getLessonQuestions, getUnitStats } from '@/lib/content'
import { ProgressDashboard } from '@/components/home/progress-dashboard'

export const metadata: Metadata = {
  title: 'تقدمي',
  description: 'متابعة تقدمك في دروس الوحدة الأولى ونتائج اختباراتك.',
}

export default function ProgressPage() {
  const lessons = getLessons()
  const stats = getUnitStats()

  const data = lessons.map((l) => ({
    id: l.lessonId,
    order: l.order,
    title: l.title,
    sections: l.sections.map((s) => s.sectionId),
    minutes: l.estimatedMinutes,
    questions: getLessonQuestions(l.lessonId).length,
  }))

  return <ProgressDashboard lessons={data} stats={stats} />
}
