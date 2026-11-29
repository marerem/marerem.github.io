'use client'
// One attention head: scores become shares through softmax, so more tokens compete for the same 100%. Scores are made up; the math is real.
import { useEffect, useRef, useState } from 'react'
import { useWidth } from '@/components/viz/rot-charts'

const RETRY_SCORE = 4
const OTHER_SCORE = 1
const TOTALS = [6, 50, 500, 5000]
const NOTE_WORDS = ['do', 'not', 'write', 'retry', 'code', 'again']
const MAX_DRAWN = 60
const HEIGHT = 170
const STEP_MS = 2400

function retryShare(total: number) {
  const retry = Math.exp(RETRY_SCORE)
  return retry / (retry + (total - 1) * Math.exp(OTHER_SCORE))
}

const formatShare = (share: number) => `${(share * 100).toFixed(1).replace(/\.0$/, '')}%`
const round = (n: number) => n.toFixed(1)

export function AttentionHead() {
  const { ref, width } = useWidth(640)
  const [index, setIndex] = useState(0)
  const root = useRef<HTMLDivElement>(null)
  const timer = useRef<ReturnType<typeof setInterval> | null>(null)

  const stop = () => {
    if (timer.current) clearInterval(timer.current)
    timer.current = null
  }

  useEffect(() => {
    if (!root.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        observer.disconnect()
        timer.current = setInterval(() => {
          setIndex((current) => {
            if (current >= TOTALS.length - 2) stop()
            return Math.min(current + 1, TOTALS.length - 1)
          })
        }, STEP_MS)
      },
      { threshold: 0.6 },
    )
    observer.observe(root.current)
    return () => {
      observer.disconnect()
      stop()
    }
  }, [])

  const total = TOTALS[index]
  const share = retryShare(total)
  const otherEach = (1 - share) / (total - 1)
  const drawn = Math.min(total, MAX_DRAWN)
  const labeled = total === NOTE_WORDS.length
  const retryIndex = labeled ? NOTE_WORDS.indexOf('retry') : Math.round(drawn * 0.55)
  const margin = 24
  const spacing = (width - margin * 2) / Math.max(drawn - 1, 1)
  const baseY = HEIGHT - 44
  const originX = width / 2
  const xs = Array.from({ length: drawn }, (_, i) => margin + i * spacing)

  return (
    <div ref={root} className="not-prose my-8 rounded-2xl border border-[var(--line)] bg-[var(--card)] p-5 [--series-note:#ff8fc7] [.light_&]:[--series-note:#d97706]">
      <div className="flex flex-wrap gap-1 rounded-lg border border-[var(--line)] p-0.5 sm:inline-flex" role="group" aria-label="Tokens in the window">
        {TOTALS.map((value, i) => (
          <button
            key={value}
            type="button"
            aria-pressed={i === index}
            onClick={() => {
              stop()
              setIndex(i)
            }}
            className={`flex-1 rounded-md px-3 py-1 font-mono text-xs whitespace-nowrap transition-colors ${i === index ? 'bg-[var(--card2)] text-[var(--text)]' : 'text-[var(--muted)] hover:text-[var(--text)]'}`}
          >
            {value.toLocaleString('en-US')} tokens
          </button>
        ))}
      </div>

      <div className="mt-5 flex justify-center">
        <span className="rounded-lg border border-[var(--line2)] bg-[var(--card2)] px-3 py-1.5 text-center text-xs font-semibold text-[var(--text)]">
          Attention head: &quot;Should I write retry code?&quot;
        </span>
      </div>

      <div ref={ref}>
        <svg width={width} height={HEIGHT} role="img" aria-label={`With ${total} tokens in the window, retry gets ${formatShare(share)} of the attention`} className="block">
          {xs.map((x, i) => {
            const isRetry = i === retryIndex
            return (
              <line
                key={`line-${total}-${i}`}
                x1={round(originX)}
                y1={0}
                x2={round(x)}
                y2={baseY}
                stroke={isRetry ? 'var(--series-note)' : 'var(--muted)'}
                strokeWidth={isRetry ? round(Math.max(1.5, share * 16)) : round(Math.max(0.5, otherEach * 40))}
                strokeLinecap="round"
                opacity={isRetry ? 1 : 0.45}
              />
            )
          })}
          {xs.map((x, i) => {
            const isRetry = i === retryIndex
            return (
              <g key={`token-${total}-${i}`}>
                <circle cx={round(x)} cy={baseY} r={isRetry ? 6 : drawn > 20 ? 1.5 : 3.5} fill={isRetry ? 'var(--series-note)' : 'var(--muted)'} />
                {(labeled || isRetry) && (
                  <text x={round(x)} y={baseY + 22} textAnchor="middle" fontSize="12" fontWeight={isRetry ? 700 : 400} fill={isRetry ? 'var(--text)' : 'var(--muted)'} fontFamily="ui-monospace, monospace">
                    {labeled ? NOTE_WORDS[i] : 'retry'}
                  </text>
                )}
              </g>
            )
          })}
        </svg>
      </div>

      <div className="mt-1" aria-live="polite">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-xs text-[var(--muted)]">
          <span>
            <span className="font-mono text-2xl font-semibold text-[var(--text)]">{formatShare(share)}</span> goes to &quot;retry&quot;
          </span>
          <span>
            {formatShare(1 - share)} is shared by all the other tokens
          </span>
        </div>
        <div className="mt-2 flex h-3 gap-0.5" aria-hidden="true">
          <span className="min-w-1 rounded-l-[4px] bg-[var(--series-note)] transition-[width] duration-500 motion-reduce:transition-none" style={{ width: `${(share * 100).toFixed(2)}%` }} />
          <span className="flex-1 rounded-r-[4px] bg-[var(--muted)]" />
        </div>
      </div>

      <p className="mt-3 border-t border-[var(--line)] pt-3 text-xs leading-relaxed text-[var(--muted)]">
        The score for &quot;retry&quot; stays at {RETRY_SCORE} and every other token stays at {OTHER_SCORE}. Only the number of tokens changes.
        {total > MAX_DRAWN ? ` Only ${MAX_DRAWN} lines are drawn here.` : ''} The scores are made up, the softmax math is real, and real models run many heads at once.
      </p>
    </div>
  )
}
