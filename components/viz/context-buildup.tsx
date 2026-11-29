'use client'
// The migration agent's context window filling up, one layer at a time. Token counts are illustrative, and add up to the normal run in WindowGrowth.
import { useEffect, useRef, useState } from 'react'

type Layer = { name: string; tagline: string; tokens: number; color: string; example: string }

const LAYERS: Layer[] = [
  {
    name: 'System prompt and task',
    tagline: 'How the agent behaves, and what to do today. A few lines, or a few pages.',
    tokens: 2200,
    color: 'var(--cyan)',
    example: 'You are a migration agent.\nTask: move customers and orders to the new database.',
  },
  {
    name: 'AGENTS.md',
    tagline: 'How this exact project is built.',
    tokens: 3000,
    color: 'var(--violet)',
    example: 'Source is db-02, target is db-03.\nRun validate.sh after every batch.',
  },
  {
    name: 'Tools and skills',
    tagline: 'Everything the agent can call, and how to use it.',
    tokens: 7700,
    color: 'var(--lime)',
    example: 'load_batch(table, size): load rows into the target\nSKILL.md: how we handle bad dates',
  },
  {
    name: 'Run logs',
    tagline: 'What it has run so far, and how each run went.',
    tokens: 16000,
    color: 'var(--muted)',
    example: 'load_batch 1: OK, 5,000 rows\nload_batch 2: OK, 5,000 rows\nload_batch 3: OK, 5,000 rows',
  },
  {
    name: 'Error messages',
    tagline: 'What went wrong along the way.',
    tokens: 3000,
    color: 'var(--series-error)',
    example: 'ERROR: invalid date at row 1,042\n  column: created_at, value: 31/02/2019',
  },
  {
    name: 'Schemas, data and file contents',
    tagline: 'The biggest one by far: everything the agent has read so far.',
    tokens: 80000,
    color: 'var(--text)',
    example: 'CREATE TABLE customers (...)  -- plus 211 more tables\nsample rows, order rows, mapping files...',
  },
  {
    name: 'Notes',
    tagline: 'The smallest layer, and maybe the most useful: a line can save a lot of pointless work.',
    tokens: 300,
    color: 'var(--series-note)',
    example: 'Do not bother writing retry code.\nload_batch already retries.',
  },
]

const FULL = LAYERS.reduce((sum, layer) => sum + layer.tokens, 0)
const GATSBY = 72_000
const formatK = (tokens: number) => `${(tokens / 1000).toFixed(1).replace(/\.0$/, '')}K`
const CONTROL = 'rounded-md border border-[var(--line)] px-3 py-1 font-mono text-xs text-[var(--text)] transition-colors hover:bg-[var(--card2)] disabled:opacity-40 disabled:hover:bg-transparent'

export function ContextBuildUp() {
  const [count, setCount] = useState(1)
  const root = useRef<HTMLDivElement>(null)
  const timer = useRef<ReturnType<typeof setInterval> | null>(null)

  const stopPlaying = () => {
    if (timer.current) clearInterval(timer.current)
    timer.current = null
  }

  // Fill the window once when it scrolls into view; readers can take over with the buttons.
  useEffect(() => {
    if (!root.current) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setCount(LAYERS.length)
      return
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        observer.disconnect()
        timer.current = setInterval(() => {
          setCount((c) => {
            if (c >= LAYERS.length - 1) stopPlaying()
            return Math.min(c + 1, LAYERS.length)
          })
        }, 1400)
      },
      { threshold: 0.5 },
    )
    observer.observe(root.current)
    return () => {
      observer.disconnect()
      stopPlaying()
    }
  }, [])

  const go = (next: number) => {
    stopPlaying()
    setCount(next)
  }

  const shown = LAYERS.slice(0, count)
  const total = shown.reduce((sum, layer) => sum + layer.tokens, 0)
  const latest = shown[shown.length - 1]

  return (
    <div ref={root} className="not-prose my-8 rounded-2xl border border-[var(--line)] bg-[var(--card)] p-5 [--series-error:#ffb35c] [.light_&]:[--series-error:#be123c] [--series-note:#ff8fc7] [.light_&]:[--series-note:#d97706]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-semibold text-[var(--text)]">The migration agent&apos;s context window</p>
        <div className="flex items-center gap-2">
          <button type="button" className={CONTROL} disabled={count === 1} onClick={() => go(count - 1)}>
            ← back
          </button>
          <span className="font-mono text-xs text-[var(--muted)]">
            {count} / {LAYERS.length}
          </span>
          <button type="button" className={CONTROL} disabled={count === LAYERS.length} onClick={() => go(count + 1)}>
            add layer →
          </button>
        </div>
      </div>

      <div className="mt-5 grid gap-5 sm:grid-cols-[150px_1fr]">
        <div className="flex h-[220px] flex-col-reverse gap-0.5 overflow-hidden rounded-xl border border-[var(--line2)] bg-[var(--card2)] p-1 sm:h-[340px]" aria-hidden="true">
          {shown.map((layer) => (
            <div
              key={layer.name}
              className="shrink-0 rounded-[3px] transition-[height] duration-700 ease-out motion-reduce:transition-none"
              style={{ height: `calc((100% - 18px) * ${(layer.tokens / FULL).toFixed(4)})`, minHeight: 5, background: layer.color }}
            />
          ))}
        </div>

        <div className="min-w-0">
          <p className="font-mono text-3xl font-semibold tracking-tight text-[var(--text)]">{formatK(total)}</p>
          <p className="mt-1 text-xs text-[var(--muted)]">
            tokens, or {(total / GATSBY).toFixed(2)} Gatsbys
          </p>

          <div className="mt-4 space-y-1">
            {LAYERS.map((layer, i) => (
              <div key={layer.name} className={`grid grid-cols-[1fr_auto] items-center gap-3 text-xs transition-opacity duration-300 ${i < count ? 'opacity-100' : 'opacity-30'}`}>
                <span className="flex items-center gap-2 text-[var(--text)]">
                  <span className="size-2.5 shrink-0 rounded-sm" style={{ background: layer.color }} />
                  {layer.name}
                </span>
                <span className="font-mono text-[var(--text)]">{i < count ? formatK(layer.tokens) : '–'}</span>
              </div>
            ))}
          </div>

          <div className="mt-4 border-t border-[var(--line)] pt-3" aria-live="polite">
            <p className="min-h-8 text-xs leading-relaxed text-[var(--muted)]">
              <span className="font-semibold text-[var(--text)]">{latest.name}:</span> {latest.tagline}
            </p>
            <pre className="mt-2 min-h-16 overflow-x-auto rounded-lg border border-[var(--line)] bg-[var(--card)] px-3 py-2 font-mono text-[11px] leading-relaxed text-[var(--soft)]">{latest.example}</pre>
          </div>
        </div>
      </div>

      <p className="mt-3 text-xs text-[var(--muted)]">Illustrative token counts.</p>
    </div>
  )
}
