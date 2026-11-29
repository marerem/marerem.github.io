'use client'
// Context window sizes drawn to scale, with a linear/log switch. Sources are listed at the end of the post.
import { useState } from 'react'

type Row = { name: string; detail: string; tokens: number; featured?: boolean }

const GROUPS: { title: string; rows: Row[] }[] = [
  {
    title: 'How we got here',
    rows: [
      { name: 'GPT-3', detail: 'Jun 2020', tokens: 2_048 },
      { name: 'GPT-4', detail: 'Mar 2023', tokens: 8_192 },
      { name: 'Claude', detail: 'May 2023', tokens: 100_000 },
      { name: 'Gemini 1.5 Pro', detail: 'Feb 2024', tokens: 1_000_000 },
      { name: 'Gemini 1.5 Pro', detail: 'Jun 2024', tokens: 2_000_000 },
    ],
  },
  {
    title: 'What you get today',
    rows: [
      { name: 'Ollama', detail: 'under 24 GiB VRAM', tokens: 4_000, featured: true },
      { name: 'Ollama', detail: '24–48 GiB VRAM', tokens: 32_000, featured: true },
      { name: 'Ollama', detail: '48+ GiB VRAM', tokens: 256_000, featured: true },
      { name: 'DeepSeek V4', detail: '', tokens: 1_000_000, featured: true },
      { name: 'Claude Opus 5.5', detail: '', tokens: 1_000_000, featured: true },
      { name: 'Gemini 4 Argon', detail: '', tokens: 1_048_576, featured: true },
    ],
  },
]

const GATSBY = 72_000 // tokens, as measured by Anthropic in 2023
const MAX = 2_000_000
const LOG_MIN = 1_000

type Scale = 'linear' | 'log'

const TICKS: Record<Scale, { at: number; label: string }[]> = {
  linear: [
    { at: 0, label: '0' },
    { at: 500_000, label: '500K' },
    { at: 1_000_000, label: '1M' },
    { at: 1_500_000, label: '1.5M' },
    { at: 2_000_000, label: '2M' },
  ],
  log: [
    { at: 1_000, label: '1K' },
    { at: 10_000, label: '10K' },
    { at: 100_000, label: '100K' },
    { at: 1_000_000, label: '1M' },
  ],
}

function position(tokens: number, scale: Scale) {
  if (scale === 'linear') return (tokens / MAX) * 100
  return (Math.log10(tokens / LOG_MIN) / Math.log10(MAX / LOG_MIN)) * 100
}

function shortTokens(tokens: number) {
  if (tokens === 1_048_576) return '1.05M'
  if (tokens >= 1_000_000) return `${tokens / 1_000_000}M`
  if (tokens === 2_048) return '2K'
  if (tokens === 8_192) return '8K'
  return `${tokens / 1_000}K`
}

function gatsbys(tokens: number) {
  const n = tokens / GATSBY
  return n < 1 ? n.toFixed(2) : n.toFixed(1)
}

const LAYOUT = 'grid grid-cols-[1fr_auto] gap-x-3 sm:grid-cols-[190px_1fr_44px]'

export function ContextScale() {
  const [scale, setScale] = useState<Scale>('linear')
  const [active, setActive] = useState<Row>(GROUPS[1].rows[0])

  return (
    <div className="not-prose my-8 rounded-2xl border border-[var(--line)] bg-[var(--card)] p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1 rounded-lg border border-[var(--line)] p-0.5" role="group" aria-label="Scale">
          {(['linear', 'log'] as Scale[]).map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={s === scale}
              onClick={() => setScale(s)}
              className={`rounded-md px-3 py-1 font-mono text-xs transition-colors ${s === scale ? 'bg-[var(--card2)] text-[var(--text)]' : 'text-[var(--muted)] hover:text-[var(--text)]'}`}
            >
              {s}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[var(--muted)]">
          <span className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-sm bg-[var(--muted)]" /> older models
          </span>
          <span className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-sm bg-[var(--lime)]" /> today's models
          </span>
        </div>
      </div>

      {GROUPS.map((group) => (
        <div key={group.title} className="mt-5">
          <p className="mb-1 font-mono text-[10px] font-semibold tracking-wider text-[var(--muted)] uppercase">{group.title}</p>
          {group.rows.map((row) => {
            const isActive = row === active
            return (
              <button
                key={`${row.name}-${row.detail}`}
                type="button"
                aria-pressed={isActive}
                onMouseEnter={() => setActive(row)}
                onFocus={() => setActive(row)}
                onClick={() => setActive(row)}
                className={`${LAYOUT} w-full items-center rounded-md px-1 py-1 text-left transition-colors ${isActive ? 'bg-[var(--card2)]' : ''}`}
              >
                <span className="truncate text-xs text-[var(--text)]">
                  {row.name} {row.detail && <span className="text-[var(--muted)]">{row.detail}</span>}
                </span>
                <span className="order-3 col-span-2 mt-1 h-3 rounded-r-[4px] bg-[var(--card2)] sm:order-none sm:col-span-1 sm:mt-0">
                  <span
                    className={`block h-full rounded-r-[4px] transition-[width] duration-500 ease-out motion-reduce:transition-none ${row.featured ? 'bg-[var(--lime)]' : 'bg-[var(--muted)]'}`}
                    style={{ width: `${position(row.tokens, scale).toFixed(2)}%`, minWidth: 2 }}
                  />
                </span>
                <span className="text-right font-mono text-xs text-[var(--text)]">{shortTokens(row.tokens)}</span>
              </button>
            )
          })}
        </div>
      ))}

      <div className={`${LAYOUT} mt-1 px-1`} aria-hidden="true">
        <span className="hidden sm:block" />
        <span className="relative col-span-2 h-4 border-t border-[var(--line2)] sm:col-span-1">
          {TICKS[scale].map((tick) => {
            const x = position(tick.at, scale)
            const shift = x < 1 ? '0' : x > 99 ? '-100%' : '-50%'
            return (
              <span
                key={tick.label}
                className="absolute top-1 font-mono text-[10px] text-[var(--muted)]"
                style={{ left: `${x}%`, transform: `translateX(${shift})` }}
              >
                {tick.label}
              </span>
            )
          })}
        </span>
      </div>

      <p className="mt-4 border-t border-[var(--line)] pt-3 text-xs text-[var(--muted)]" aria-live="polite">
        <span className="text-[var(--text)]">
          {active.name}{active.detail && ` (${active.detail})`}
        </span>
        : {active.tokens.toLocaleString('en-US')} tokens ≈{' '}
        <span className="font-mono text-[var(--text)]">{gatsbys(active.tokens)}</span> Gatsbys
      </p>
    </div>
  )
}
