'use client'
// Context rot chart. Data comes from Chroma's "Context Rot" report (2025); see the post's sources.
import { useEffect, useRef, useState, type ReactNode } from 'react'

export function useWidth(fallback: number) {
  const ref = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(fallback)
  useEffect(() => {
    if (!ref.current) return
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width))
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])
  return { ref, width }
}

function Figure({ title, note, children }: { title: string; note: ReactNode; children: ReactNode }) {
  return (
    <figure className="not-prose my-8 rounded-2xl border border-[var(--line)] bg-[var(--card)] p-5 [--series-claude:#ffb35c] [.light_&]:[--series-claude:#db2777]">
      <p className="mb-3 text-sm font-semibold text-[var(--text)]">{title}</p>
      {children}
      <figcaption className="mt-3 border-t border-[var(--line)] pt-3 text-xs leading-relaxed text-[var(--muted)]">{note}</figcaption>
    </figure>
  )
}

// Printed on the charts in Chroma's report: LongMemEval, focused (~300 tokens) vs full (~113K tokens).
const FOCUSED_VS_FULL = [
  { name: 'Claude Opus 4', focused: 0.92, full: 0.38 },
  { name: 'Claude Opus 4, thinking', focused: 0.95, full: 0.72 },
  { name: 'Claude Sonnet 4', focused: 0.89, full: 0.38 },
  { name: 'Gemini 2.5 Pro', focused: 0.91, full: 0.72 },
  { name: 'Gemini 2.5 Pro, thinking', focused: 0.96, full: 0.9 },
  { name: 'Gemini 2.5 Flash', focused: 0.86, full: 0.58 },
]

export function FocusedVsFullChart() {
  return (
    <Figure
      title="Same questions, same answer: how many did each model get right?"
      note={
        <>
          Further right is better. Six of the models in <a href="https://www.trychroma.com/research/context-rot">Chroma&apos;s
          report</a>. &quot;Thinking&quot; means the model reasons first. Claude&apos;s low scores partly come from declining
          to answer when unsure.
        </>
      }
    >
      <div className="mb-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[var(--muted)]">
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-full border-2 border-[var(--text)]" /> only the relevant part (about 300 tokens)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-full bg-[var(--text)]" /> the whole chat history (about 113K tokens)
        </span>
      </div>
      <div className="space-y-3 sm:space-y-2">
        {FOCUSED_VS_FULL.map((row) => (
          <div key={row.name} className="grid grid-cols-[1fr_auto] items-center gap-x-3 sm:grid-cols-[170px_1fr_88px]">
            <span className="text-xs text-[var(--text)]">{row.name}</span>
            <span className="relative order-3 col-span-2 mt-1.5 h-3 sm:order-none sm:col-span-1 sm:mt-0">
              <span className="absolute inset-x-0 top-1/2 h-px bg-[var(--line)]" />
              <span
                className="absolute top-1/2 h-0.5 -translate-y-1/2 bg-[var(--muted)]"
                style={{ left: `${row.full * 100}%`, width: `${(row.focused - row.full) * 100}%` }}
              />
              <span
                className="absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--text)]"
                style={{ left: `${row.full * 100}%` }}
              />
              <span
                className="absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[var(--text)] bg-[var(--bg)]"
                style={{ left: `${row.focused * 100}%` }}
              />
            </span>
            <span className="text-right font-mono text-xs text-[var(--text)]">
              {Math.round(row.focused * 100)}% → {Math.round(row.full * 100)}%
            </span>
          </div>
        ))}
      </div>
    </Figure>
  )
}
