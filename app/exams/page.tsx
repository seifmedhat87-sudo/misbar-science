import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft, ClipboardCheck, Timer } from 'lucide-react'
import { getExams, getLessons, getSectionExam } from '@/lib/content'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

export const metadata: Metadata = {
  title: 'الاختبارات',
  description: 'اختبار شامل، محاكاة بزمن، واختبارات لكل درس وقسم في الوحدة الأولى.',
}

export default function ExamsPage() {
  const exams = getExams()
  const lessons = getLessons()
  const unit = exams.find((e) => e.id === 'unit')!
  const mock = exams.find((e) => e.id === 'mock')!

  return (
    <div className="mx-auto max-w-page px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <span className="eyebrow">الوحدة الأولى</span>
      <h1 className="mt-1.5 font-display text-[28px] font-extrabold tracking-tight text-foreground sm:text-[36px]">
        الاختبارات
      </h1>
      <p className="mt-2 max-w-2xl text-[14.5px] leading-8 text-[#3d4b47]">
        اختبار شامل ومحاكاة بزمن على نمط امتحان المدرسة، واختبار قصير بعد كل قسم وكل درس. كل اختبار يُصحَّح فورًا
        ويعرض الشرح والصفحة المرجعية.
      </p>

      <div className="mt-6 grid gap-3 md:grid-cols-2">
        {[unit, mock].map((exam) => (
          <div key={exam.id} className="surface flex flex-col p-5 sm:p-6">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-soft text-primary">
              {exam.id === 'unit' ? <ClipboardCheck className="h-5 w-5" /> : <Timer className="h-5 w-5" />}
            </span>
            <h2 className="mt-3 font-display text-[18px] font-bold text-foreground">{exam.title}</h2>
            <p className="mt-1 text-[13px] leading-7 text-muted-foreground">{exam.description}</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              <Badge variant="default">
                <span className="num">{exam.questionCount}</span> سؤالًا
              </Badge>
              <Badge variant="default">
                <span className="num">{exam.durationMinutes}</span> دقيقة
              </Badge>
              <Badge variant="outline">
                <span className="num">{exam.totalMarks}</span> درجة
              </Badge>
            </div>
            <Button asChild className="mt-4 w-full">
              <Link href={`/exams/${exam.id}`}>
                ابدأ <ArrowLeft className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        ))}
      </div>

      <section className="mt-10">
        <h2 className="font-display text-[20px] font-bold text-foreground">اختبارات الدروس</h2>
        <p className="mt-0.5 text-[12.5px] text-muted-foreground">عشرة أسئلة بعد كل درس، عشر دقائق لكل اختبار.</p>
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          {lessons.map((lesson) => {
            const exam = exams.find((e) => e.id === `les-${lesson.lessonId}`)
            if (!exam) return null
            return (
              <Link
                key={exam.id}
                href={`/exams/${exam.id}`}
                className="surface flex items-center gap-3 p-3.5 transition-all hover:-translate-y-0.5 hover:shadow-lift"
              >
                <span className="num flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-muted text-[13px] font-bold text-[#43524e]">
                  {String(lesson.order).padStart(2, '0')}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[14px] font-semibold text-foreground">{lesson.title}</span>
                  <span className="num text-[11.5px] text-muted-foreground">
                    {exam.questionCount} أسئلة · {exam.durationMinutes} دقيقة
                  </span>
                </span>
                <ArrowLeft className="h-4 w-4 shrink-0 text-muted-foreground" />
              </Link>
            )
          })}
        </div>
      </section>

      <section className="mt-10">
        <h2 className="font-display text-[20px] font-bold text-foreground">اختبارات الأقسام</h2>
        <p className="mt-0.5 text-[12.5px] text-muted-foreground">
          53 اختبارًا قصيرًا بعد كل قسم — مناسب للمراجعة السريعة أثناء المذاكرة.
        </p>
        <div className="mt-4 space-y-2">
          {lessons.map((lesson) => {
            const sections = lesson.sections
              .map((s) => ({ section: s, exam: getSectionExam(s.sectionId) }))
              .filter((x) => x.exam)
            if (!sections.length) return null
            return (
              <details key={lesson.lessonId} className="surface overflow-hidden">
                <summary className="flex cursor-pointer items-center gap-2 px-4 py-3 text-[14px] font-semibold text-foreground">
                  <span className="num text-[12px] text-muted-foreground">{String(lesson.order).padStart(2, '0')}</span>
                  {lesson.title}
                  <span className="num ms-auto text-[11.5px] font-normal text-muted-foreground">
                    {sections.length} اختبارات
                  </span>
                </summary>
                <div className="grid gap-1.5 border-t border-border bg-[#fcfbf6] p-3 sm:grid-cols-2">
                  {sections.map(({ section, exam }) => (
                    <Link
                      key={section.sectionId}
                      href={`/exams/${exam!.id}`}
                      className="flex items-center justify-between gap-2 rounded-xl border border-border bg-card px-3 py-2 text-[12.5px] font-semibold text-[#3d4b47] transition-colors hover:border-border-strong"
                    >
                      <span className="truncate">{section.title}</span>
                      <span className="num shrink-0 text-[11px] text-muted-foreground">{exam!.questionCount} أسئلة</span>
                    </Link>
                  ))}
                </div>
              </details>
            )
          })}
        </div>
      </section>
    </div>
  )
}
