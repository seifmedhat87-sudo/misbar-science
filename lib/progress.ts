'use client'

import { useSyncExternalStore } from 'react'

export interface Attempt {
  id: string
  examId: string
  title: string
  score: number
  total: number
  at: number
  durationSec: number
  skill: Record<string, { correct: number; total: number }>
}

export interface ProgressState {
  sections: Record<string, number>
  lessons: Record<string, number>
  attempts: Attempt[]
  answers: Record<string, { v: 'correct' | 'wrong'; at: number }>
}

const KEY = 'misbar.progress.v1'

const EMPTY: ProgressState = { sections: {}, lessons: {}, attempts: [], answers: {} }

let state: ProgressState = EMPTY
let loaded = false
const listeners = new Set<() => void>()

function read(): ProgressState {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return EMPTY
    const parsed = JSON.parse(raw)
    return {
      sections: parsed.sections ?? {},
      lessons: parsed.lessons ?? {},
      attempts: Array.isArray(parsed.attempts) ? parsed.attempts : [],
      answers: parsed.answers ?? {},
    }
  } catch {
    return EMPTY
  }
}

function ensure() {
  if (loaded || typeof window === 'undefined') return
  state = read()
  loaded = true
}

function commit(next: ProgressState) {
  state = next
  loaded = true
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    /* storage may be full or blocked; keep the in-memory state */
  }
  listeners.forEach((l) => l())
}

export function subscribe(cb: () => void) {
  ensure()
  listeners.add(cb)
  return () => {
    listeners.delete(cb)
  }
}

export function getSnapshot() {
  ensure()
  return state
}

export function getServerSnapshot() {
  return EMPTY
}

export function useProgress(): ProgressState {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
}

export const progressActions = {
  sectionDone(sectionId: string) {
    ensure()
    if (state.sections[sectionId]) return
    commit({ ...state, sections: { ...state.sections, [sectionId]: Date.now() } })
  },
  lessonDone(lessonId: string) {
    ensure()
    if (state.lessons[lessonId]) return
    commit({ ...state, lessons: { ...state.lessons, [lessonId]: Date.now() } })
  },
  recordAnswer(questionId: string, correct: boolean) {
    ensure()
    commit({
      ...state,
      answers: { ...state.answers, [questionId]: { v: correct ? 'correct' : 'wrong', at: Date.now() } },
    })
  },
  recordAttempt(attempt: Attempt) {
    ensure()
    commit({ ...state, attempts: [attempt, ...state.attempts].slice(0, 60) })
  },
  reset() {
    commit({ sections: {}, lessons: {}, attempts: [], answers: {} })
  },
}

export function lessonCompletion(progress: ProgressState, lessonId: string, sectionIds: string[]) {
  const done = sectionIds.filter((s) => Boolean(progress.sections[s])).length
  return { done, total: sectionIds.length, complete: done === sectionIds.length && sectionIds.length > 0 }
}

export function overallCompletion(progress: ProgressState, sectionIds: string[]) {
  const done = sectionIds.filter((s) => Boolean(progress.sections[s])).length
  return { done, total: sectionIds.length, pct: sectionIds.length ? Math.round((done / sectionIds.length) * 100) : 0 }
}

export function lastVisited(progress: ProgressState, orderedSectionIds: string[]) {
  const entries = orderedSectionIds
    .map((id) => ({ id, at: progress.sections[id] ?? 0 }))
    .filter((e) => e.at > 0)
    .sort((a, b) => b.at - a.at)
  return entries[0]?.id ?? null
}
