import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getExam, getExamQuestions, getExams, getGradingScale } from '@/lib/content'
import { ExamRunner } from '@/components/exam/exam-runner'

export function generateStaticParams() {
  return getExams().map((e) => ({ examId: e.id }))
}

export async function generateMetadata({ params }: { params: Promise<{ examId: string }> }): Promise<Metadata> {
  const { examId } = await params
  const exam = getExam(examId)
  if (!exam) return { title: 'اختبار غير موجود' }
  return { title: exam.title, description: exam.description }
}

export default async function ExamPage({ params }: { params: Promise<{ examId: string }> }) {
  const { examId } = await params
  const exam = getExam(examId)
  if (!exam) notFound()

  const questions = getExamQuestions(exam)
  const lessonId = exam.questions[0]?.lessonId

  return (
    <ExamRunner
      exam={{
        id: exam.id,
        kind: exam.kind,
        title: exam.title,
        description: exam.description,
        durationMinutes: exam.durationMinutes,
        questionCount: exam.questionCount,
        totalMarks: exam.totalMarks,
      }}
      questions={questions}
      scale={getGradingScale()}
      backHref={exam.kind === 'section' || exam.kind === 'lesson' ? `/lessons/${lessonId}` : '/exams'}
    />
  )
}
