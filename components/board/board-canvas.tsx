'use client'

import { useMemo } from 'react'
import type { BoardEvent } from '@/lib/content'
import { parsePair, roughArrow, roughCircle, roughRect } from './handdrawn'
import { cn } from '@/lib/utils'

const W = 960
const H = 620
const INK = '#17282a'
const ACCENT = '#a85420'

type Item = { key: string; event: BoardEvent }

function visible(events: BoardEvent[], time: number): Item[] {
  const out: Item[] = []
  events.forEach((e, i) => {
    if (e.time > time + 0.001) return
    if (e.type === 'erase') {
      out.length = 0
      return
    }
    if (e.type === 'write_text' || e.type === 'draw_shape' || e.type === 'draw_arrow') {
      out.push({ key: `${i}:${e.time}`, event: e })
    }
  })
  return out
}

function strokeProps(index: number, delay = 0, duration = 1.05) {
  return {
    fill: 'none',
    stroke: INK,
    strokeWidth: 2.1,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    pathLength: 1,
    style: {
      strokeDasharray: 1,
      strokeDashoffset: 0,
      animation: `draw-in ${duration}s cubic-bezier(.33,1,.68,1) ${delay}s both`,
      ['--dash' as string]: 1,
    },
  }
}

function TextBlock({ event, first }: { event: BoardEvent; first: boolean }) {
  const x = event.position?.x ?? 60
  const y = event.position?.y ?? 60
  const len = (event.text ?? '').length
  const size = first ? 33 : len > 120 ? 18.5 : len > 70 ? 20.5 : 23
  const width = Math.min(880, W - x - 40)
  const lines = Math.max(1, Math.ceil(len / (size > 20 ? 46 : 60)))
  const height = Math.max(46, lines * size * 1.6 + 10)
  return (
    <foreignObject x={x} y={y - 6} width={width} height={height} style={{ overflow: 'visible' }}>
      <div
        className="board-text animate-fade-up"
        style={{ fontSize: size, fontWeight: first ? 800 : 600, lineHeight: 1.5 }}
      >
        {event.text}
      </div>
    </foreignObject>
  )
}

function CompareCard({ event }: { event: BoardEvent }) {
  const pair = parsePair(event.text ?? '')
  if (!pair) return <TextBlock event={event} first={false} />
  const x = Math.min(event.position?.x ?? 50, 90)
  const y = Math.min(event.position?.y ?? 120, 330)
  const width = Math.min(860, W - x - 50)
  return (
    <foreignObject x={x} y={y - 10} width={width} height={210} style={{ overflow: 'visible' }}>
      <div
        className="animate-fade-up overflow-hidden rounded-[14px] border bg-white/95"
        style={{ borderColor: 'rgba(23,40,42,.14)', boxShadow: '0 10px 24px -18px rgba(23,40,42,.5)' }}
      >
        <div className="grid grid-cols-2" style={{ fontSize: 15 }}>
          <div className="border-l px-3 py-2" style={{ borderColor: 'rgba(23,40,42,.1)', background: '#fbeeea' }}>
            <div className="mb-1 flex items-center gap-1.5 font-bold" style={{ color: '#ad3b2a', fontSize: 13 }}>
              <span>✕</span> خطأ شائع
            </div>
            <div className="board-text" style={{ fontSize: 14, color: '#5a2b22' }}>
              {pair.wrong}
            </div>
          </div>
          <div className="px-3 py-2" style={{ background: '#eaf3ee' }}>
            <div className="mb-1 flex items-center gap-1.5 font-bold" style={{ color: '#2f7d5c', fontSize: 13 }}>
              <span>✓</span> الصواب
            </div>
            <div className="board-text" style={{ fontSize: 14, color: '#1f4234' }}>
              {pair.right}
            </div>
          </div>
        </div>
        {pair.why ? (
          <div
            className="border-t px-3 py-1.5 text-right text-[12.5px] leading-5"
            style={{ borderColor: 'rgba(23,40,42,.08)', color: '#5b6a66', background: '#fafbf6' }}
            dir="rtl"
          >
            {pair.why}
          </div>
        ) : null}
      </div>
    </foreignObject>
  )
}

function Shape({ event, index }: { event: BoardEvent; index: number }) {
  const x = event.position?.x ?? 400
  const y = event.position?.y ?? 260
  const w = event.size?.w ?? 160
  const h = event.size?.h ?? 160
  const seed = index * 17 + 5
  const isCircle = event.shape === 'circle'
  const d = isCircle ? roughCircle(x + w / 2, y + h / 2, Math.min(w, h) / 2, seed) : roughRect(x, y, w, h, seed)
  return (
    <g>
      <path d={d} {...strokeProps(index)} />
      {event.label ? (
        <foreignObject x={x - 10} y={y + h / 2 - 20} width={w + 20} height={44}>
          <div
            className="board-text flex h-full items-center justify-center text-center font-bold"
            style={{ fontSize: 19, color: '#243633' }}
          >
            {event.label}
          </div>
        </foreignObject>
      ) : null}
    </g>
  )
}

function Arrow({ event, index }: { event: BoardEvent; index: number }) {
  const from = event.from ?? { x: 120, y: 200 }
  const to = event.to ?? { x: 420, y: 200 }
  const { shaft, head } = roughArrow(from.x, from.y, to.x, to.y, index * 13 + 3)
  return (
    <g>
      <path d={shaft} {...strokeProps(index)} />
      <path d={head} {...strokeProps(index + 1, 0.12)} />
      {event.label ? (
        <foreignObject x={(from.x + to.x) / 2 - 90} y={(from.y + to.y) / 2 - 38} width={180} height={30}>
          <div className="board-text text-center" style={{ fontSize: 16.5, color: ACCENT }}>
            {event.label}
          </div>
        </foreignObject>
      ) : null}
    </g>
  )
}

export function BoardCanvas({ events, time, className }: { events: BoardEvent[]; time: number; className?: string }) {
  const items = useMemo(() => visible(events, time), [events, time])
  const firstTextKey = items.find((i) => i.event.type === 'write_text')?.key

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={cn('h-full w-full', className)} role="img" aria-label="لوحة الشرح">
      {items.map(({ key, event }, idx) => {
        if (event.type === 'write_text') {
          const isFirst = firstTextKey === key
          if (event.left || event.right || parsePair(event.text ?? '')) {
            return <CompareCard key={key} event={event} />
          }
          return <TextBlock key={key} event={event} first={isFirst} />
        }
        if (event.type === 'draw_shape') return <Shape key={key} event={event} index={idx} />
        if (event.type === 'draw_arrow') return <Arrow key={key} event={event} index={idx} />
        return null
      })}
    </svg>
  )
}
