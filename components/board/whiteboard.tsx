'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import WaveSurfer from 'wavesurfer.js'
import {
  Check,
  Gauge,
  Lightbulb,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
  Maximize2,
  X,
} from 'lucide-react'
import type { BoardEvent, Question, WhiteboardScript } from '@/lib/content'
import { asset } from '@/lib/assets'
import { clock } from '@/lib/format'
import { gradeAnswer } from '@/lib/grade'
import { cn } from '@/lib/utils'
import { BoardCanvas } from './board-canvas'
import { Button } from '@/components/ui/button'

const SPEEDS = [0.75, 1, 1.25]

interface Props {
  script: WhiteboardScript
  duration: number
  boardQuestions: Record<string, Question>
  completed?: boolean
  onComplete?: () => void
  onFirstPlay?: () => void
}

export function Whiteboard({ script, duration, boardQuestions, completed, onComplete, onFirstPlay }: Props) {
  const waveRef = useRef<HTMLDivElement | null>(null)
  const wsRef = useRef<WaveSurfer | null>(null)
  const handled = useRef<Set<number>>(new Set())
  const [time, setTime] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [muted, setMuted] = useState(false)
  const [speed, setSpeed] = useState(1)
  const [started, setStarted] = useState(false)
  const [audioFailed, setAudioFailed] = useState(false)
  const [pauseAt, setPauseAt] = useState<{ index: number; event: BoardEvent } | null>(null)
  const [full, setFull] = useState(false)

  const events = script.timeline

  /* ---------------- audio ---------------- */
  useEffect(() => {
    const el = waveRef.current
    if (!el) return
    let ws: WaveSurfer
    try {
      ws = WaveSurfer.create({
        container: el,
        url: asset(script.audioFile),
        height: 38,
        waveColor: '#c8d4cf',
        progressColor: '#0e5e54',
        cursorColor: '#a85420',
        cursorWidth: 2,
        barWidth: 2,
        barGap: 3,
        barRadius: 3,
        normalize: true,
        dragToSeek: true,
      })
    } catch {
      setAudioFailed(true)
      return
    }
    wsRef.current = ws
    ws.on('play', () => setPlaying(true))
    ws.on('pause', () => setPlaying(false))
    ws.on('finish', () => setPlaying(false))
    ws.on('timeupdate', (t) => setTime(t))
    ws.on('error', () => setAudioFailed(true))
    return () => {
      try {
        ws.destroy()
      } catch {
        /* ignore */
      }
      wsRef.current = null
    }
  }, [script.audioFile])

  /* fallback clock when the audio cannot load */
  useEffect(() => {
    if (!audioFailed || !playing) return
    let raf = 0
    let last = performance.now()
    const tick = (now: number) => {
      const dt = ((now - last) / 1000) * speed
      last = now
      setTime((t) => {
        const next = t + dt
        if (next >= duration) {
          setPlaying(false)
          return duration
        }
        return next
      })
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [audioFailed, playing, speed, duration])

  /* ---------------- pause points ---------------- */
  useEffect(() => {
    if (pauseAt) return
    const hit = events.findIndex(
      (e, i) => (e.type === 'show_question' || e.type === 'pause_for_thinking') && e.time <= time + 0.05 && !handled.current.has(i),
    )
    if (hit === -1) return
    const event = events[hit]
    if (event.time > time + 1.5) return
    handled.current.add(hit)
    wsRef.current?.pause()
    setPlaying(false)
    setPauseAt({ index: hit, event })
  }, [time, pauseAt, events])

  const resume = useCallback(
    (from?: number) => {
      setPauseAt(null)
      const at = from ?? time
      const ws = wsRef.current
      if (ws) {
        ws.setTime(Math.min(at + 0.05, duration))
        ws.play()
      } else {
        setTime(at + 0.05)
        setPlaying(true)
      }
    },
    [time, duration],
  )

  const toggle = useCallback(() => {
    if (pauseAt) return
    const ws = wsRef.current
    if (!started) {
      setStarted(true)
      onFirstPlay?.()
    }
    if (!ws || audioFailed) {
      setPlaying((p) => !p)
      return
    }
    if (ws.isPlaying()) ws.pause()
    else ws.play()
  }, [pauseAt, started, onFirstPlay, audioFailed])

  const seek = useCallback(
    (t: number) => {
      const clamped = Math.max(0, Math.min(duration, t))
      setTime(clamped)
      wsRef.current?.setTime(clamped)
      handled.current = new Set(
        events.map((e, i) => (e.time <= clamped ? i : -1)).filter((i) => i >= 0 && events[i].type === 'erase'),
      )
    },
    [duration, events],
  )

  const toggleMute = () => {
    const next = !muted
    setMuted(next)
    wsRef.current?.setVolume(next ? 0 : 1)
  }

  const cycleSpeed = () => {
    const next = SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length]
    setSpeed(next)
    wsRef.current?.setPlaybackRate(next)
  }

  /* ---------------- derived ---------------- */
  const caption = useMemo(() => {
    let text = ''
    for (const e of events) {
      if (e.time <= time + 0.05 && e.scriptSentence) text = e.scriptSentence
    }
    return text
  }, [events, time])

  const annotation = useMemo(() => {
    let last: BoardEvent | null = null
    for (const e of events) {
      if (e.time > time + 0.05) break
      if (e.type === 'erase') last = null
      else if (e.type === 'highlight' || e.type === 'reveal_answer') last = e
    }
    return last
  }, [events, time])

  const question = pauseAt?.event.questionId ? boardQuestions[pauseAt.event.questionId] : undefined
  const answerText = useMemo(() => {
    if (!pauseAt) return ''
    if (question) return question.answer
    for (let i = pauseAt.index; i < events.length; i++) {
      if (events[i].type === 'reveal_answer') return events[i].text ?? ''
    }
    return ''
  }, [pauseAt, question, events])

  const progress = duration ? Math.min(100, (time / duration) * 100) : 0

  return (
    <div className="overflow-hidden rounded-[22px] border border-border bg-card shadow-card">
      {/* board */}
      <div className="relative">
        <div className="board-paper relative aspect-[16/10] w-full overflow-hidden">
          <BoardCanvas events={events} time={time} />

          {/* annotation band */}
          {annotation ? (
            <div className="pointer-events-none absolute inset-x-0 bottom-0 p-3 sm:p-4">
              <div
                className={cn(
                  'animate-fade-up flex items-start gap-2.5 rounded-2xl border px-3.5 py-2.5 text-[13.5px] leading-6 shadow-sm backdrop-blur-sm sm:text-[14.5px]',
                  annotation.type === 'reveal_answer'
                    ? 'border-[#cfe3d8] bg-[#eef6f1]/95 text-[#1f4234]'
                    : 'border-[#eeddc9] bg-[#fdf3e7]/95 text-[#6b431f]',
                )}
              >
                <span className="mt-0.5 shrink-0">
                  {annotation.type === 'reveal_answer' ? (
                    <Check className="h-4 w-4 text-ok" />
                  ) : (
                    <Lightbulb className="h-4 w-4 text-accent" />
                  )}
                </span>
                <span className="min-w-0">
                  <span className="me-1 font-bold">
                    {annotation.type === 'reveal_answer' ? 'الإجابة:' : 'فكرة أساسية:'}
                  </span>
                  {annotation.text}
                </span>
              </div>
            </div>
          ) : null}

          {/* start veil */}
          {!started ? (
            <button
              type="button"
              onClick={toggle}
              className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-[#0b1f1d]/35 backdrop-blur-[1.5px] transition-colors hover:bg-[#0b1f1d]/45"
              aria-label="تشغيل الشرح"
            >
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-card text-primary shadow-lift">
                <Play className="ms-0.5 h-7 w-7 fill-current" />
              </span>
              <span className="rounded-full bg-card/95 px-4 py-1.5 text-[13.5px] font-bold text-foreground">
                شغّل الشرح المرسوم
              </span>
            </button>
          ) : null}

          {/* question pause */}
          {pauseAt ? (
            <QuestionPause
              mode={pauseAt.event.type === 'pause_for_thinking' ? 'thinking' : 'question'}
              text={pauseAt.event.text ?? ''}
              question={question}
              answer={answerText}
              seconds={Math.max(6, Math.round(pauseAt.event.duration || 6))}
              onDone={() => resume(pauseAt.event.time + (pauseAt.event.duration || 0) + 0.2)}
            />
          ) : null}
        </div>

        {/* caption */}
        <div className="flex min-h-[54px] items-start gap-2.5 border-t border-border bg-[#fafbf6] px-4 py-3">
          <Sparkles className="mt-1 h-4 w-4 shrink-0 text-accent" />
          <p key={caption} className="animate-fade-up text-[13.5px] leading-6 text-[#4a5a56]">
            {caption || 'ابدأ التشغيل ليظهر الشرح خطوة بخطوة على السبورة.'}
          </p>
        </div>
      </div>

      {/* controls */}
      <div className="border-t border-border bg-card px-3 py-2.5 sm:px-4">
        <div ref={waveRef} className="mb-2 hidden sm:block" />
        <div className="flex items-center gap-1.5 sm:gap-2">
          <Button
            type="button"
            size="icon"
            variant="primary"
            onClick={toggle}
            aria-label={playing ? 'إيقاف مؤقت' : 'تشغيل'}
            className="h-10 w-10 shrink-0"
          >
            {playing ? <Pause className="h-4 w-4 fill-current" /> : <Play className="ms-0.5 h-4 w-4 fill-current" />}
          </Button>
          <Button
            type="button"
            size="icon-sm"
            variant="ghost"
            onClick={() => seek(0)}
            aria-label="من البداية"
            className="shrink-0"
          >
            <RotateCcw className="h-4 w-4" />
          </Button>

          <input
            type="range"
            className="scrub min-w-0 flex-1"
            min={0}
            max={Math.max(1, duration)}
            step={0.1}
            value={time}
            onChange={(e) => seek(Number(e.target.value))}
            aria-label="موضع التشغيل"
          />

          <span className="num hidden shrink-0 text-[12px] font-semibold text-muted-foreground sm:inline">
            {clock(time)} / {clock(duration)}
          </span>
          <Button type="button" size="icon-sm" variant="ghost" onClick={cycleSpeed} aria-label="سرعة التشغيل" className="shrink-0">
            <span className="flex items-center gap-0.5 text-[12px] font-bold">
              <Gauge className="h-3.5 w-3.5" />
              {speed}×
            </span>
          </Button>
          <Button type="button" size="icon-sm" variant="ghost" onClick={toggleMute} aria-label="الصوت" className="shrink-0">
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </Button>
          <Button type="button" size="icon-sm" variant="ghost" onClick={() => setFull(true)} aria-label="تكبير اللوحة" className="shrink-0">
            <Maximize2 className="h-4 w-4" />
          </Button>
        </div>
        <div className="mt-2 h-1 overflow-hidden rounded-full bg-muted sm:hidden">
          <div className="h-full rounded-full bg-primary transition-[width] duration-150" style={{ width: `${progress}%` }} />
        </div>
      </div>

      {full ? (
        <div className="fixed inset-0 z-[60] flex flex-col bg-[#0b1f1d]/95 p-2 sm:p-6">
          <div className="flex items-center justify-between gap-2 pb-2">
            <p className="min-w-0 flex-1 truncate text-[13px] font-bold text-white/90">{script.title}</p>
            <button
              type="button"
              onClick={() => setFull(false)}
              className="flex shrink-0 items-center gap-1 rounded-full bg-white/10 px-3 py-1.5 text-[12px] font-bold text-white"
            >
              <X className="h-3.5 w-3.5" /> إغلاق
            </button>
          </div>
          <div className="relative flex-1 overflow-hidden">
            <div className="board-paper absolute left-1/2 top-1/2 h-[100vw] w-[100vh] -translate-x-1/2 -translate-y-1/2 rotate-90 overflow-hidden rounded-xl sm:h-full sm:w-full sm:translate-x-0 sm:translate-y-0 sm:rotate-0">
              <BoardCanvas events={events} time={time} />
            </div>
          </div>
          <div className="mt-2 flex items-center gap-2">
            <Button type="button" size="icon" onClick={toggle} aria-label="تشغيل" className="h-9 w-9 shrink-0">
              {playing ? <Pause className="h-4 w-4 fill-current" /> : <Play className="ms-0.5 h-4 w-4 fill-current" />}
            </Button>
            <input
              type="range"
              className="scrub min-w-0 flex-1"
              min={0}
              max={Math.max(1, duration)}
              step={0.1}
              value={time}
              onChange={(e) => seek(Number(e.target.value))}
              aria-label="موضع التشغيل"
            />
            <span className="num shrink-0 text-[12px] font-semibold text-white/80">
              {clock(time)} / {clock(duration)}
            </span>
          </div>
        </div>
      ) : null}

      {onComplete ? (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-[#fafbf6] px-4 py-3">
          <p className="text-[12.5px] text-muted-foreground">
            شاهدت المقطع؟ علّم القسم كمكتمل لتتابع تقدمك في الوحدة.
          </p>
          <Button size="sm" variant={completed ? 'soft' : 'primary'} onClick={onComplete} disabled={completed}>
            {completed ? (
              <>
                <Check className="h-4 w-4" /> تم إكمال القسم
              </>
            ) : (
              'أكملت هذا القسم'
            )}
          </Button>
        </div>
      ) : null}
    </div>
  )
}

function QuestionPause({
  mode,
  text,
  question,
  answer,
  seconds,
  onDone,
}: {
  mode: 'question' | 'thinking'
  text: string
  question?: Question
  answer: string
  seconds: number
  onDone: () => void
}) {
  const [picked, setPicked] = useState<string | null>(null)
  const [revealed, setRevealed] = useState(mode === 'thinking')
  const [left, setLeft] = useState(seconds)

  useEffect(() => {
    if (mode !== 'thinking' || revealed) return
    if (left <= 0) {
      setRevealed(true)
      return
    }
    const id = setTimeout(() => setLeft((n) => n - 1), 1000)
    return () => clearTimeout(id)
  }, [left, mode, revealed])

  const options = question?.options?.length ? question.options : null
  const verdict = picked ? gradeAnswer(question ?? ({ type: 'short_answer', answer } as Question), picked) : null

  return (
    <div className="absolute inset-0 z-20 flex items-end justify-center bg-[#0b1f1d]/45 p-2.5 backdrop-blur-[2px] sm:items-center sm:p-6">
      <div className="animate-fade-up w-full max-w-lg rounded-3xl border border-border bg-card p-4 shadow-lift sm:p-5">
        <div className="flex items-center justify-between gap-2">
          <span className="eyebrow flex items-center gap-1.5">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-accent" />
            {mode === 'thinking' ? 'فكّر قبل أن نكمل' : 'سؤال على السبورة'}
          </span>
          {mode === 'thinking' ? (
            <span className="num rounded-full bg-muted px-2 py-0.5 text-[12px] font-bold text-muted-foreground">
              {Math.max(0, left)} ث
            </span>
          ) : null}
        </div>

        <p className="mt-2.5 text-[15.5px] font-semibold leading-7 text-foreground sm:text-[16.5px]">{text}</p>

        {options && !revealed ? (
          <div className="mt-3 grid gap-1.5">
            {options.map((opt) => {
              const isPicked = picked === opt
              const isRight = question ? gradeAnswer(question, opt) === 'correct' : false
              return (
                <button
                  key={opt}
                  type="button"
                  disabled={Boolean(picked)}
                  onClick={() => {
                    setPicked(opt)
                    setRevealed(true)
                  }}
                  className={cn(
                    'flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-right text-[14px] font-medium transition-colors',
                    isPicked && isRight && 'border-ok bg-[#eef6f1] text-[#1f4234]',
                    isPicked && !isRight && 'border-err bg-[#fbeeea] text-[#7c2a1d]',
                    !isPicked && picked && isRight && 'border-ok/60 bg-[#f4faf7] text-[#265c45]',
                    !picked && 'border-border hover:border-border-strong hover:bg-muted/60',
                  )}
                >
                  <span>{opt}</span>
                  {picked && isRight ? <Check className="h-4 w-4 shrink-0 text-ok" /> : null}
                </button>
              )
            })}
          </div>
        ) : null}

        {revealed && answer ? (
          <div className="mt-3 rounded-xl border border-[#cfe3d8] bg-[#eef6f1] px-3 py-2 text-[13.5px] leading-6 text-[#1f4234]">
            <span className="font-bold">الإجابة: </span>
            {answer}
            {question?.explanation ? (
              <span className="mt-1 block text-[12.5px] text-[#3d6a55]">{question.explanation}</span>
            ) : null}
          </div>
        ) : null}

        <div className="mt-4 flex items-center justify-between gap-2">
          <span className="text-[12px] text-muted-foreground">
            {verdict === 'correct' ? 'إجابة صحيحة، أحسنت.' : verdict === 'wrong' ? 'راجع الإجابة ثم أكمل.' : ''}
          </span>
          <div className="flex items-center gap-2">
            {!revealed && mode === 'question' ? (
              <Button size="sm" variant="secondary" onClick={() => setRevealed(true)}>
                أظهر الإجابة
              </Button>
            ) : null}
            <Button size="sm" onClick={onDone}>
              أكمل الشرح
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
