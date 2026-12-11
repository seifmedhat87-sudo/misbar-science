import unitsJson from '@/content/units.json'
import lessonIndexJson from '@/content/lessons/index.json'
import questionsJson from '@/content/questions.json'
import examsJson from '@/content/exams.json'
import figuresJson from '@/public/figures/figures.json'
import audioManifestJson from '@/public/audio/audio-manifest.json'
import { SCRIPTS } from '@/content/whiteboard-scripts/scripts'

import lesson01 from '@/content/lessons/lesson-01.json'
import lesson02 from '@/content/lessons/lesson-02.json'
import lesson03 from '@/content/lessons/lesson-03.json'
import lesson04 from '@/content/lessons/lesson-04.json'
import lesson05 from '@/content/lessons/lesson-05.json'
import lesson06 from '@/content/lessons/lesson-06.json'
import lesson07 from '@/content/lessons/lesson-07.json'
import lesson08 from '@/content/lessons/lesson-08.json'
import lesson09 from '@/content/lessons/lesson-09.json'
import lesson10 from '@/content/lessons/lesson-10.json'

/* ------------------------------- types ------------------------------- */

export type QuestionType =
  | 'mcq'
  | 'true_false'
  | 'fill_blank'
  | 'short_answer'
  | 'calculation'
  | 'ordering'
  | 'matching'
  | 'justify'
  | 'compare'
  | 'what_if'
  | 'figure_interpret'

export interface Question {
  id: string
  lessonId: string
  sectionId: string
  type: QuestionType
  difficulty: 'easy' | 'medium' | 'hard'
  question: string
  options?: string[] | null
  answer: string
  explanation: string
  pageRef: string
  source: string
  index: number
  skill: string
  feedbackCorrect: string
  feedbackWrong: string
  examImportance: string
  tags: string[]
  sectionRef: string
}

export interface ExamQuestionRef {
  order: number
  questionId: string
  marks: number
  lessonId: string
  sectionId: string
  difficulty: string
  skill: string
}

export interface ExamDef {
  id: string
  kind: 'section' | 'lesson' | 'unit' | 'mock'
  title: string
  description: string
  durationMinutes: number
  questionCount: number
  totalMarks: number
  questions: ExamQuestionRef[]
}

export interface LessonSection {
  sectionId: string
  title: string
  pageRef: string
  durationMinutes: number
  objective: string
  opener: string
  steps: { title: string; explain: string; pageRef: string }[]
}

export interface KeyTerm {
  term: string
  definition: string
  pageRef: string
}

export interface Flashcard {
  front: string
  back: string
  pageRef: string
  kind: string
}

export interface Lesson {
  lessonId: string
  id: string
  order: number
  lessonNumber: number
  title: string
  pageRange: { from: number; to: number }
  estimatedMinutes: number
  durationMinutes: number
  learningObjectives: string[]
  keyTerms: KeyTerm[]
  sections: LessonSection[]
  summary: { mustMemorize?: string[]; [k: string]: unknown }
  flashcards: Flashcard[]
}

export interface BoardEvent {
  time: number
  type:
    | 'write_text'
    | 'draw_shape'
    | 'draw_arrow'
    | 'highlight'
    | 'erase'
    | 'show_question'
    | 'pause_for_thinking'
    | 'reveal_answer'
  text?: string
  position?: { x: number; y: number }
  size?: { w: number; h: number }
  shape?: string
  label?: string
  from?: { x: number; y: number }
  to?: { x: number; y: number }
  target?: string
  color?: string
  duration: number
  scriptSentence: string
  scriptSentenceIndex: number
  learningGoal?: string
  questionId?: string
  left?: string
  right?: string
}

export interface WhiteboardScript {
  videoId: string
  lessonId: string
  sectionId: string
  title: string
  estimatedDuration: number
  audioFile: string
  learningGoal: string
  boardStyle?: { background: string; penColor: string; accentColor: string; font: string; rtl: boolean }
  timeline: BoardEvent[]
}

export interface Figure {
  figureId: string
  bookLabel: string
  page: string
  sectionId: string
  caption: string
  description: string
  needsTeacherReview: string | null
  svg: string
}

export interface Unit {
  id: string
  title: string
  order: number
  description: string
  source: string
  status: string
}

/* ------------------------------- data ------------------------------- */

const LESSONS = [
  lesson01, lesson02, lesson03, lesson04, lesson05,
  lesson06, lesson07, lesson08, lesson09, lesson10,
] as unknown as Lesson[]

const QUESTIONS = (questionsJson as unknown as { meta: Record<string, unknown>; questions: Question[] }).questions
const QUESTION_MAP = new Map(QUESTIONS.map((q) => [q.id, q]))

const FIGURES = (figuresJson as unknown as { meta: Record<string, unknown>; figures: Figure[] }).figures
const FIGURE_BY_SECTION = new Map<string, Figure[]>()
for (const f of FIGURES) {
  const list = FIGURE_BY_SECTION.get(f.sectionId) ?? []
  list.push(f)
  FIGURE_BY_SECTION.set(f.sectionId, list)
}

const AUDIO = audioManifestJson as unknown as Record<string, { durationSeconds: number; mp3: string }>

const SCRIPT_BY_SECTION = new Map<string, WhiteboardScript>()
for (const script of Object.values(SCRIPTS)) {
  SCRIPT_BY_SECTION.set(script.sectionId, script)
}

const rawExams = examsJson as unknown as {
  sectionQuizzes: Omit<ExamDef, 'id' | 'kind'>[]
  lessonExams: Omit<ExamDef, 'id' | 'kind'>[]
  unitExam: Omit<ExamDef, 'id' | 'kind'>
  mockExam: Omit<ExamDef, 'id' | 'kind'>
}

function sectionOf(exam: { questions: ExamQuestionRef[] }) {
  return exam.questions[0]?.sectionId ?? ''
}

function lessonOf(exam: { questions: ExamQuestionRef[] }) {
  return exam.questions[0]?.lessonId ?? ''
}

const EXAMS: ExamDef[] = [
  ...rawExams.sectionQuizzes.map((e) => ({
    ...e,
    id: `sec-${sectionOf(e)}`,
    kind: 'section' as const,
  })),
  ...rawExams.lessonExams.map((e) => ({
    ...e,
    id: `les-${lessonOf(e)}`,
    kind: 'lesson' as const,
  })),
  { ...rawExams.unitExam, id: 'unit', kind: 'unit' as const },
  { ...rawExams.mockExam, id: 'mock', kind: 'mock' as const },
]

const EXAM_MAP = new Map(EXAMS.map((e) => [e.id, e]))

/* ------------------------------ accessors ------------------------------ */

export const unit: Unit = (unitsJson as unknown as Unit[])[0]

export function getLessons(): Lesson[] {
  return LESSONS
}

export function getLesson(lessonId: string): Lesson | undefined {
  return LESSONS.find((l) => l.lessonId === lessonId)
}

export function getLessonSections(lessonId: string) {
  const lesson = getLesson(lessonId)
  if (!lesson) return []
  return lesson.sections.map((s) => ({
    ...s,
    script: SCRIPT_BY_SECTION.get(s.sectionId),
    figures: FIGURE_BY_SECTION.get(s.sectionId) ?? [],
  }))
}

export function getScript(sectionId: string): WhiteboardScript | undefined {
  return SCRIPT_BY_SECTION.get(sectionId)
}

export function getAudioDuration(videoId: string): number | undefined {
  return AUDIO[videoId]?.durationSeconds
}

export function getQuestions(): Question[] {
  return QUESTIONS
}

export function getQuestion(id: string): Question | undefined {
  return QUESTION_MAP.get(id)
}

export function getQuestionsForSection(sectionId: string): Question[] {
  return QUESTIONS.filter((q) => q.sectionId === sectionId)
}

export function getQuestionsForLesson(lessonId: string): Question[] {
  return QUESTIONS.filter((q) => q.lessonId === lessonId)
}

export const getLessonQuestions = getQuestionsForLesson

export function getExams(): ExamDef[] {
  return EXAMS
}

export function getExam(id: string): ExamDef | undefined {
  return EXAM_MAP.get(id)
}

export function getExamQuestions(exam: ExamDef): Question[] {
  return exam.questions
    .map((ref) => QUESTION_MAP.get(ref.questionId))
    .filter((q): q is Question => Boolean(q))
}

export function getSectionExam(sectionId: string) {
  return EXAM_MAP.get(`sec-${sectionId}`)
}

export function getLessonExam(lessonId: string) {
  return EXAM_MAP.get(`les-${lessonId}`)
}

export function getFigures(): Figure[] {
  return FIGURES
}

export function getFiguresForSection(sectionId: string): Figure[] {
  return FIGURE_BY_SECTION.get(sectionId) ?? []
}

export function getFigure(figureId: string): Figure | undefined {
  return FIGURES.find((f) => f.figureId === figureId)
}

export function getUnitStats() {
  return {
    lessons: LESSONS.length,
    sections: LESSONS.reduce((n, l) => n + l.sections.length, 0),
    questions: QUESTIONS.length,
    figures: FIGURES.length,
    audioClips: Object.keys(AUDIO).length,
    minutes: LESSONS.reduce((n, l) => n + l.estimatedMinutes, 0),
  }
}


export interface GradeBand {
  min: number
  max?: number
  label: string
  advice: string
}

export function getGradingScale(): GradeBand[] {
  const meta = (examsJson as unknown as { meta: { gradingScale: GradeBand[] } }).meta
  return meta.gradingScale
}

export const QUESTION_TYPE_LABEL: Record<QuestionType, string> = {
  mcq: 'اختيار من متعدد',
  true_false: 'صح أو خطأ',
  fill_blank: 'أكمل الفراغ',
  short_answer: 'إجابة قصيرة',
  calculation: 'مسألة حسابية',
  ordering: 'ترتيب',
  matching: 'مطابقة',
  justify: 'تعليل',
  compare: 'مقارنة',
  what_if: 'ماذا لو',
  figure_interpret: 'قراءة شكل',
}

export const DIFFICULTY_LABEL: Record<string, string> = {
  easy: 'سهل',
  medium: 'متوسط',
  hard: 'صعب',
}

export const SKILLS = ['تذكر', 'فهم', 'تطبيق', 'تحليل'] as const
