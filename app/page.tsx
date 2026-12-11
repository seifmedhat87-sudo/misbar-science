import Link from 'next/link'
import { ArrowLeft, BookOpen, ClipboardCheck, Mic, Sparkles, Timer } from 'lucide-react'

import { getLessons, getLessonQuestions, getUnitStats, unit } from '@/lib/content'
import { asset } from '@/lib/assets'
import { LessonGrid } from '@/components/home/lesson-grid'
import { HeroCta } from '@/components/home/hero-cta'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

export default function HomePage() {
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
    <div>
      <section className="relative overflow-hidden border-b border-border">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.5]"
          style={{
            backgroundImage:
              'radial-gradient(circle at 85% 10%, rgba(14,94,84,.10), transparent 45%), radial-gradient(circle at 10% 90%, rgba(185,98,47,.08), transparent 40%)',
          }}
        />
        <div className="relative mx-auto max-w-page px-4 pb-14 pt-8 sm:px-6 lg:px-8 lg:pb-20 lg:pt-14">
          <div className="grid items-center gap-12 lg:grid-cols-[1.06fr_0.94fr]">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="primary">
                  <span className="h-1.5 w-1.5 rounded-full bg-primary" /> الوحدة الأولى
                </Badge>
                <span className="eyebrow">الصف الأول الثانوي · الفصل الدراسي الأول</span>
              </div>

              <h1 className="mt-4 font-display text-[34px] font-extrabold leading-[1.18] tracking-tight text-foreground sm:text-[44px] lg:text-[50px]">
                النظام البيئي
                <span className="text-primary"> المائي</span>
              </h1>

              <p className="mt-4 max-w-xl text-[15.5px] leading-8 text-[#3d4b47]">
                عشر دروس على صفحات الكتاب نفسه، كل قسم مشروح على سبورة تُرسم أمامك مع صوت المعلم،
                ثم أسئلة تفاعلية واختبارات تُصحَّح فورًا وتُبيّن لك ما تحتاج مراجعته.
              </p>

              <div className="mt-7">
                <HeroCta lessons={cards.map((c) => ({ id: c.id, sections: c.sections }))} />
              </div>

              <dl className="mt-9 grid max-w-md grid-cols-4 gap-3">
                {[
                  { n: stats.lessons, label: 'دروس' },
                  { n: stats.sections, label: 'قسمًا' },
                  { n: stats.questions, label: 'سؤالًا' },
                  { n: stats.figures, label: 'شكلًا' },
                ].map((s) => (
                  <div key={s.label}>
                    <dt className="num font-display text-[22px] font-extrabold leading-none text-foreground">{s.n}</dt>
                    <dd className="mt-1 text-[11.5px] font-semibold text-muted-foreground">{s.label}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="relative mx-auto w-full max-w-md lg:max-w-none">
              <div className="absolute -inset-6 rounded-[40px] bg-[radial-gradient(circle_at_35%_25%,rgba(14,94,84,.10),transparent_62%)]" />
              <div className="relative -rotate-[1.4deg] rounded-[22px] border border-border bg-white p-3 shadow-lift">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={asset('/figures/lesson-diagrams/fig-01.svg')}
                  alt="الشكل 1-1: نسب الماء واليابس على سطح الأرض"
                  className="h-auto w-full rounded-lg"
                />
                <div className="mt-2 flex items-center justify-between px-1 pb-0.5">
                  <span className="num text-[11.5px] font-semibold text-muted-foreground">الشكل 1-1 · ص5</span>
                  <span className="flex items-center gap-1.5 text-[11.5px] font-bold text-primary">
                    <Mic className="h-3.5 w-3.5" /> سبورة مسموعة
                  </span>
                </div>
              </div>
              <div className="absolute -bottom-6 left-1 rotate-[2deg] rounded-2xl border border-border bg-card px-3.5 py-2 shadow-lift">
                <span className="num text-[14px] font-extrabold text-foreground">{stats.audioClips}</span>{' '}
                <span className="text-[11.5px] font-semibold text-muted-foreground">مقطعًا مرسومًا بالصوت</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-page px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            <span className="eyebrow">خطة الوحدة</span>
            <h2 className="mt-1 font-display text-[24px] font-extrabold tracking-tight text-foreground sm:text-[28px]">
              عشرة دروس على صفحات الكتاب
            </h2>
          </div>
          <Button asChild variant="ghost" size="sm" className="shrink-0">
            <Link href="/lessons">
              كل الدروس <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
        </div>
        <LessonGrid lessons={cards} />
      </section>

      <section className="border-y border-border bg-[#fbf9f1]">
        <div className="mx-auto max-w-page px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
          <span className="eyebrow">قِس نفسك</span>
          <h2 className="mt-1 font-display text-[24px] font-extrabold tracking-tight text-foreground sm:text-[28px]">
            اختبارات على شكل امتحان المدرسة
          </h2>
          <div className="mt-5 grid gap-3 md:grid-cols-3">
            <Link
              href="/exams/unit"
              className="group surface flex flex-col gap-2 p-5 transition-all hover:-translate-y-0.5 hover:shadow-lift"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-soft text-primary">
                <ClipboardCheck className="h-5 w-5" />
              </span>
              <h3 className="mt-1 font-display text-[16px] font-bold">الاختبار الشامل</h3>
              <p className="text-[12.5px] leading-6 text-muted-foreground">
                40 سؤالًا تغطي الوحدة كلها، موضوعي ومقالي قصير وحسابي، مع تصحيح وشرح لكل سؤال.
              </p>
              <span className="num mt-auto pt-2 text-[11.5px] font-semibold text-primary">45 دقيقة · 40 درجة</span>
            </Link>

            <Link
              href="/exams/mock"
              className="group surface flex flex-col gap-2 p-5 transition-all hover:-translate-y-0.5 hover:shadow-lift"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-soft text-accent">
                <Timer className="h-5 w-5" />
              </span>
              <h3 className="mt-1 font-display text-[16px] font-bold">محاكاة بزمن</h3>
              <p className="text-[12.5px] leading-6 text-muted-foreground">
                نفس نمط الاختبار الشامل بترتيب مختلف، والتصحيح بعد التسليم فقط — كالامتحان الحقيقي.
              </p>
              <span className="num mt-auto pt-2 text-[11.5px] font-semibold text-accent">45 دقيقة · 40 درجة</span>
            </Link>

            <Link
              href="/exams"
              className="group surface flex flex-col gap-2 p-5 transition-all hover:-translate-y-0.5 hover:shadow-lift"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-muted text-[#43524e]">
                <BookOpen className="h-5 w-5" />
              </span>
              <h3 className="mt-1 font-display text-[16px] font-bold">اختبارات الدروس والأقسام</h3>
              <p className="text-[12.5px] leading-6 text-muted-foreground">
                53 اختبارًا قصيرًا للأقسام و10 اختبارات للدروس، تغذية راجعة فورية بعد كل سؤال.
              </p>
              <span className="num mt-auto pt-2 text-[11.5px] font-semibold text-primary">63 اختبارًا</span>
            </Link>
          </div>
        </div>
      </section>

      <footer className="mx-auto max-w-page px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-xl text-[11.5px] leading-6 text-muted-foreground">
            {unit.source} — الوحدة الأولى «{unit.title}». كل سؤال وشرح مبنيّ على نص الكتاب مع الإشارة إلى الصفحة المطبوعة.
          </p>
          <span className="flex items-center gap-1.5 text-[11.5px] font-semibold text-muted-foreground">
            <Sparkles className="h-3.5 w-3.5 text-accent" /> مِسبار · العلوم المتكاملة
          </span>
        </div>
      </footer>
    </div>
  )
}
