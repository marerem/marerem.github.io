'use client'
// How the migration agent's window grows over seven iterations, for a normal run and each failure case. All numbers are illustrative.
import { useEffect, useRef, useState } from 'react'

type Iteration = { action: string; instructions: number; work: number; problem: number }
type CaseId = 'normal' | 'poisoning' | 'distraction' | 'confusion' | 'clash'
type GrowthCase = { title: string; problemLabel?: string; offLabel: string; onLabel: string; off: Iteration[]; on: Iteration[] }

const it = (action: string, instructions: number, work: number, problem = 0): Iteration => ({ action, instructions, work, problem })

const CASES: Record<CaseId, GrowthCase> = {
  normal: {
    title: 'A normal run, iteration by iteration',
    offLabel: 'Keep everything',
    onLabel: 'Decide each step',
    off: [
      it('Read the source schema. All of it stays.', 13.2, 25),
      it('Sample rows. They stay too.', 13.2, 33),
      it('Read the target schema.', 13.2, 38),
      it('Load a test batch. It fails, and the error stays.', 13.2, 41),
      it('Write the mapping rules.', 13.2, 43),
      it('Scan every order row in the main window. A huge jump.', 13.2, 83),
      it('Load all 40 batches. Every log stays. Job done.', 13.2, 99),
    ],
    on: [
      it('Read the source schema, then keep only the 2 tables needed.', 13.2, 1),
      it('Sample rows, note what was learned, and remove the rows.', 13.2, 1.1),
      it('Read the target schema. It stays.', 13.2, 6.1),
      it('Load a test batch. It fails, and the error stays.', 13.2, 9.2),
      it('Write the mapping rules. They stay.', 13.2, 11.2),
      it('A sub-agent scans the orders and returns one line.', 13.2, 11.7),
      it('Load all 40 batches and keep one line of logs. Job done.', 13.2, 12.1),
    ],
  },
  poisoning: {
    title: 'Poisoning over seven iterations',
    problemLabel: 'Built on the bad note',
    offLabel: 'Without fix',
    onLabel: 'With fix',
    off: [
      it('Read the source schema.', 13.2, 25),
      it('Access to db-02 fails. The agent writes "orders is empty".', 13.2, 26, 0.5),
      it('The plan skips orders.', 13.2, 30, 4),
      it('The mapping rules leave orders out.', 13.2, 33, 9),
      it('Load customers only.', 13.2, 35, 15),
      it('Validation only checks customers, so it passes.', 13.2, 36, 22),
      it('"Migration complete." No orders were moved.', 13.2, 37, 30),
    ],
    on: [
      it('Read the source schema, then keep only the 2 tables needed.', 13.2, 1),
      it('The check on db-02 fails. The note says UNKNOWN.', 13.2, 1.1, 0.1),
      it('The agent stops and asks for access.', 13.2, 1.2, 0.1),
      it('Access is fixed. The real count replaces the UNKNOWN note.', 13.2, 6),
      it('Write the mapping rules, including orders.', 13.2, 9),
      it('Load customers and orders.', 13.2, 11),
      it('Counts match: 84,112 orders. Job done.', 13.2, 12),
    ],
  },
  distraction: {
    title: 'Distraction over seven iterations',
    problemLabel: "The agent's own files",
    offLabel: 'Without fix',
    onLabel: 'With fix',
    off: [
      it('Load batch 11.', 13.2, 25, 1),
      it('Load batch 12.', 13.2, 30, 3),
      it('Update PROGRESS.md.', 13.2, 33, 8),
      it('Re-read DECISIONS.md.', 13.2, 33, 16),
      it('Rewrite PLAN.md.', 13.2, 33, 28),
      it('Review earlier decisions.', 13.2, 33, 44),
      it('Update PROGRESS.md. Still at batch 12 of 40.', 13.2, 33, 64),
    ],
    on: [
      it('Load batch 11.', 13.2, 12, 1),
      it('Load batch 12.', 13.2, 14, 4),
      it('Update the notes.', 13.2, 16, 12),
      it('Compact: the full files move out of the window.', 13.2, 18, 1),
      it('Load batches 13 to 25.', 13.2, 20, 5),
      it('Load batches 26 to 39.', 13.2, 22, 12),
      it('Compact again and load batch 40. Job done.', 13.2, 24, 1),
    ],
  },
  confusion: {
    title: 'Confusion over seven iterations',
    problemLabel: 'Results from wrong tools',
    offLabel: '46 tools',
    onLabel: '5 tools',
    off: [
      it('46 tool definitions are loaded before any work starts.', 24, 3),
      it('Picks insert_batch. Wrong tool.', 24, 7, 3),
      it('Picks bulk_insert. Wrong again.', 24, 11, 9),
      it('Picks import_csv, and has to clean up after it.', 24, 16, 15),
      it('Tries load_rows.', 24, 22, 22),
      it('Tries copy_table.', 24, 30, 30),
      it('Task failed.', 24, 38, 40),
    ],
    on: [
      it('Only 5 tool definitions are loaded.', 7.2, 2),
      it('Picks load_batch first time.', 7.2, 4),
      it('Validates the counts.', 7.2, 6),
      it('Loads the next batches.', 7.2, 8),
      it('Validates again.', 7.2, 10),
      it('Updates the notes.', 7.2, 12),
      it('Task passed.', 7.2, 14),
    ],
  },
  clash: {
    title: 'Clash over seven iterations',
    problemLabel: 'Out-of-date versions',
    offLabel: 'Without fix',
    onLabel: 'With fix',
    off: [
      it('Load the first batches.', 13.2, 15),
      it('Note: "Retry code was not done."', 13.2, 20),
      it('Retry gets added. Now both versions are in the window.', 13.2, 26, 3),
      it('The agent reads the old note and writes retry code again.', 13.2, 32, 7),
      it('Now there are two retry versions to reconcile.', 13.2, 38, 12),
      it('It re-reads both and changes the code again.', 13.2, 44, 18),
      it('Still arguing with its own history.', 13.2, 50, 26),
    ],
    on: [
      it('Load the first batches.', 13.2, 15),
      it('Note: "Retry code was not done."', 13.2, 20),
      it('Retry gets added. Both versions are in the window for a moment.', 13.2, 26, 3),
      it('Prune: the old note is deleted.', 13.2, 30),
      it('Another stale line appears.', 13.2, 34, 2),
      it('Too tangled: start a fresh window with only verified facts.', 13.2, 6),
      it('Carry on from the next batch, with the mess left behind.', 13.2, 10),
    ],
  },
}

const MAX = 125
const TICKS = [0, 40, 80, 120]
const STEP_MS = 800
const CONTROL = 'rounded-md border border-[var(--line)] px-3 py-1 font-mono text-xs text-[var(--text)] transition-colors hover:bg-[var(--card2)] disabled:opacity-40 disabled:hover:bg-transparent'
const pct = (value: number) => `${((value / MAX) * 100).toFixed(2)}%`
const formatK = (value: number) => `${value.toFixed(1).replace(/\.0$/, '')}K`

export function WindowGrowth({ caseId }: { caseId: CaseId }) {
  const growth = CASES[caseId]
  const [fixed, setFixed] = useState(false)
  const [active, setActive] = useState(0)
  const [started, setStarted] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const timer = useRef<ReturnType<typeof setInterval> | null>(null)
  const iterations = fixed ? growth.on : growth.off
  const last = iterations.length - 1

  const stop = () => {
    if (timer.current) clearInterval(timer.current)
    timer.current = null
  }

  useEffect(() => {
    if (!root.current) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        observer.disconnect()
        setStarted(true)
      },
      { threshold: 0.5 },
    )
    observer.observe(root.current)
    return () => observer.disconnect()
  }, [])

  // Replay the run when it comes into view, and whenever the reader flips the switch.
  useEffect(() => {
    if (!started) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setActive(last)
      return
    }
    setActive(0)
    timer.current = setInterval(() => {
      setActive((current) => {
        if (current >= last - 1) stop()
        return Math.min(current + 1, last)
      })
    }, STEP_MS)
    return stop
  }, [started, fixed, last])

  const choose = (index: number) => {
    stop()
    setActive(index)
  }

  const current = iterations[active]
  const total = current.instructions + current.work + current.problem

  return (
    <figure ref={root} className="not-prose my-8 rounded-2xl border border-[var(--line)] bg-[var(--card)] p-5 [--series-error:#ffb35c] [.light_&]:[--series-error:#be123c]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-semibold text-[var(--text)]">{growth.title}</p>
        <div className="flex gap-1 rounded-lg border border-[var(--line)] p-0.5" role="group" aria-label="Version of the run">
          {[false, true].map((value) => (
            <button
              key={String(value)}
              type="button"
              aria-pressed={value === fixed}
              onClick={() => setFixed(value)}
              className={`rounded-md px-3 py-1 font-mono text-xs transition-colors ${value === fixed ? 'bg-[var(--card2)] text-[var(--text)]' : 'text-[var(--muted)] hover:text-[var(--text)]'}`}
            >
              {value ? growth.onLabel : growth.offLabel}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <p className="font-mono text-2xl font-semibold tracking-tight text-[var(--text)]">{formatK(total)}</p>
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[var(--muted)]">
          <span className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-sm bg-[var(--cyan)]" /> Instructions
          </span>
          <span className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-sm bg-[var(--muted)]" /> Actual work
          </span>
          {growth.problemLabel && (
            <span className="flex items-center gap-1.5">
              <span className="size-2.5 rounded-sm bg-[var(--series-error)]" /> {growth.problemLabel}
            </span>
          )}
        </div>
      </div>

      <div className="relative mt-3 ml-9 h-56 sm:h-64">
        {TICKS.map((tick) => (
          <div key={tick} className="absolute inset-x-0 border-t border-[var(--line)]" style={{ bottom: pct(tick) }}>
            <span className="absolute -left-9 w-7 -translate-y-1/2 text-right font-mono text-[10px] text-[var(--muted)]">{tick === 0 ? '0' : `${tick}K`}</span>
          </div>
        ))}
        <div className="absolute inset-0 flex items-end justify-around gap-1">
          {iterations.map((iteration, i) => {
            const shown = i <= active
            return (
              <button
                key={i}
                type="button"
                aria-label={`Iteration ${i + 1}: ${iteration.action} ${formatK(iteration.instructions + iteration.work + iteration.problem)} tokens`}
                aria-pressed={i === active}
                onClick={() => choose(i)}
                onMouseEnter={() => choose(i)}
                onFocus={() => choose(i)}
                className={`flex h-full max-w-12 flex-1 flex-col-reverse gap-0.5 rounded-t-md px-0.5 transition-opacity duration-300 ${shown ? 'opacity-100' : 'opacity-0'} ${i === active ? 'bg-[var(--card2)]' : ''}`}
              >
                <span className="block w-full shrink-0 bg-[var(--cyan)] transition-[height] duration-500 motion-reduce:transition-none" style={{ height: pct(iteration.instructions) }} />
                <span className="block w-full shrink-0 bg-[var(--muted)] transition-[height] duration-500 motion-reduce:transition-none" style={{ height: pct(iteration.work) }} />
                {iteration.problem > 0 && (
                  <span className="block w-full shrink-0 rounded-t-[3px] bg-[var(--series-error)] transition-[height] duration-500 motion-reduce:transition-none" style={{ height: pct(iteration.problem), minHeight: 3 }} />
                )}
              </button>
            )
          })}
        </div>
      </div>
      <div className="mt-1 ml-9 flex justify-around gap-1" aria-hidden="true">
        {iterations.map((_, i) => (
          <span key={i} className={`max-w-12 flex-1 text-center font-mono text-[10px] ${i === active ? 'font-semibold text-[var(--text)]' : 'text-[var(--muted)]'}`}>
            {i + 1}
          </span>
        ))}
      </div>
      <p className="mt-1 text-center text-[11px] text-[var(--muted)]">Iteration</p>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--line)] pt-3">
        <p className="min-h-10 flex-1 basis-56 text-xs leading-relaxed text-[var(--soft)]" aria-live="polite">
          <span className="font-semibold text-[var(--text)]">Iteration {active + 1}:</span> {current.action}
        </p>
        <div className="flex items-center gap-2">
          <button type="button" className={CONTROL} disabled={active === 0} onClick={() => choose(active - 1)}>
            ← back
          </button>
          <button type="button" className={CONTROL} disabled={active === last} onClick={() => choose(active + 1)}>
            next →
          </button>
        </div>
      </div>
      <figcaption className="mt-2 text-xs text-[var(--muted)]">Illustrative numbers. Every chart uses the same scale.</figcaption>
    </figure>
  )
}
