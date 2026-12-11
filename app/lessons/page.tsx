import type { Metadata } from 'next'
import { getLessons, getLessonQuestions, getUnitStats } from '@/lib/content'
import { LessonGrid } from '@/components/home/lesson-grid'

export const metadata: Metadata = {
  title: 'الدروس',
  description: 'عشرة دروس في الوحدة الأولى — النظام البيئي المائي.',
}

export default function LessonsPage() {
  const lessons = getLessons()
  const stats = getUnitStats()

  const cards = lessons.map((l) => ({
    id: l.lessonId,
    order: l.order,
    title: l.title,
    sections: l.sections.map((s) => s.sectionId),
    minutes: l.estimatedMinutes,
    questions: getLessonQuestions(l.lessonId).length,
  }))

  return (
    <div className="mx-auto max-w-page px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <span className="eyebrow">الوحدة الأولى</span>
      <h1 className="mt-1.5 font-display text-[28px] font-extrabold tracking-tight text-foreground sm:text-[36px]">
        الدروس
      </h1>
      <p className="mt-2 max-w-2xl text-[14.5px] leading-8 text-[#3d4b47]">
        <span className="num font-semibold">{stats.lessons}</span> دروس و
        <span className="num font-semibold"> {stats.sections}</span> قسمًا، كل قسم بسبورة مرسومة وصوت و
        أسئلة تفاعلية. ابدأ من أي درس، وسيُحفظ تقدمك في هذا المتصفح.
      </p>

      <div className="mt-7">
        <LessonGrid lessons={cards} />
      </div>
    </div>
  )
}
