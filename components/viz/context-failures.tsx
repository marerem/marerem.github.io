'use client'
// Context failure modes, using the post's migration agent. The run details are illustrative.
import { useState } from 'react'

type Line = { step: number; source: string; text: string; tag: string; bad?: boolean }

const VIEWS: { id: string; label: string; lines: Line[] }[] = [
  {
    id: 'poisoned',
    label: 'Poisoned',
    lines: [
      { step: 3, source: 'read_schema', text: 'Permission denied on db-02', tag: 'access failed' },
      { step: 4, source: 'notes', text: 'The orders table is empty.', tag: 'wrong guess', bad: true },
      { step: 9, source: 'plan', text: 'Skip orders, nothing to migrate.', tag: 'built on it', bad: true },
      { step: 30, source: 'report', text: 'Migration complete. All data moved.', tag: 'very confident', bad: true },
    ],
  },
  {
    id: 'checked',
    label: 'Checked',
    lines: [
      { step: 3, source: 'read_schema', text: 'Permission denied on db-02', tag: 'access failed' },
      { step: 4, source: 'notes', text: 'Could not check orders: no access to db-02.', tag: 'what happened' },
      { step: 5, source: 'agent', text: 'I need access to db-02 before I continue.', tag: 'stops and asks' },
      { step: 30, source: 'report', text: 'Migration complete. Counts match: 84,112 orders.', tag: 'verified' },
    ],
  },
]

export function PoisoningTimeline() {
  const [viewIndex, setViewIndex] = useState(0)
  const view = VIEWS[viewIndex]

  return (
    <div className="not-prose my-8 rounded-2xl border border-[var(--line)] bg-[var(--card)] p-5 [--series-error:#ffb35c] [.light_&]:[--series-error:#be123c]">
      <div className="inline-flex gap-1 rounded-lg border border-[var(--line)] p-0.5" role="group" aria-label="Version of the run">
        {VIEWS.map((v, i) => (
          <button
            key={v.id}
            type="button"
            aria-pressed={i === viewIndex}
            onClick={() => setViewIndex(i)}
            className={`rounded-md px-3 py-1 font-mono text-xs transition-colors ${i === viewIndex ? 'bg-[var(--card2)] text-[var(--text)]' : 'text-[var(--muted)] hover:text-[var(--text)]'}`}
          >
            {v.label}
          </button>
        ))}
      </div>

      <ol className="mt-5" aria-live="polite">
        {view.lines.map((line, i) => (
          <li key={`${view.id}-${line.step}`} className="relative grid grid-cols-[52px_1fr] gap-3 pb-4 last:pb-0">
            <span className="font-mono text-xs leading-5 text-[var(--muted)]">Step {line.step}</span>
            <span className="relative border-l border-[var(--line2)] pl-4">
              <span
                className="absolute top-1.5 -left-[5px] size-2.5 rounded-full"
                style={{ background: line.bad ? 'var(--series-error)' : i === 0 ? 'var(--muted)' : 'var(--cyan)' }}
              />
              <span className="flex flex-wrap items-baseline gap-x-2">
                <span className="font-mono text-[11px] text-[var(--muted)]">{line.source}</span>
                <span className={`font-mono text-[10px] ${line.bad ? 'font-semibold text-[var(--series-error)]' : 'text-[var(--muted)]'}`}>· {line.tag}</span>
              </span>
              <span className="mt-0.5 block text-sm text-[var(--text)]">{line.text}</span>
            </span>
          </li>
        ))}
      </ol>

      <p className="mt-4 border-t border-[var(--line)] pt-3 text-xs text-[var(--muted)]">An illustrative run. Only one line differs at the start: what the agent wrote down at step 4.</p>
    </div>
  )
}

const FEW_TOOLS = ['read_schema', 'list_tables', 'sample_rows', 'count_rows', 'load_batch', 'validate_counts', 'check_foreign_keys', 'run_sql', 'explain_query', 'create_table', 'add_index', 'read_file', 'write_file', 'search_files', 'read_logs', 'write_notes', 'read_notes', 'ask_human', 'run_tests']
const EXTRA_TOOLS = ['load_rows', 'bulk_insert', 'insert_batch', 'import_csv', 'copy_table', 'upsert_rows', 'load_table', 'sync_table', 'stream_rows', 'get_schema', 'describe_table', 'show_tables', 'fetch_rows', 'preview_rows', 'compare_counts', 'verify_rows', 'check_rows', 'query_db', 'run_query', 'exec_sql', 'source_query', 'target_query', 'tail_logs', 'save_note', 'git_commit', 'send_slack', 'create_ticket']

export function ToolConfusion() {
  const [many, setMany] = useState(false)
  const tools = many ? [...FEW_TOOLS, ...EXTRA_TOOLS] : FEW_TOOLS
  const pick = many ? 'insert_batch' : 'load_batch'

  return (
    <div className="not-prose my-8 rounded-2xl border border-[var(--line)] bg-[var(--card)] p-5 [--series-error:#ffb35c] [.light_&]:[--series-error:#be123c]">
      <div className="inline-flex gap-1 rounded-lg border border-[var(--line)] p-0.5" role="group" aria-label="Number of tools">
        {[false, true].map((value) => (
          <button
            key={String(value)}
            type="button"
            aria-pressed={value === many}
            onClick={() => setMany(value)}
            className={`rounded-md px-3 py-1 font-mono text-xs transition-colors ${value === many ? 'bg-[var(--card2)] text-[var(--text)]' : 'text-[var(--muted)] hover:text-[var(--text)]'}`}
          >
            {value ? `${FEW_TOOLS.length + EXTRA_TOOLS.length} tools` : `${FEW_TOOLS.length} tools`}
          </button>
        ))}
      </div>

      <p className="mt-5 text-xs text-[var(--muted)]">Next step: load the next batch of customers.</p>

      <div className="mt-3 flex min-h-40 flex-wrap content-start gap-1.5">
        {tools.map((tool) => {
          const isPick = tool === pick
          const color = many ? 'var(--series-error)' : 'var(--cyan)'
          return (
            <span
              key={tool}
              className={`rounded-md border px-1.5 py-0.5 font-mono text-[11px] ${isPick ? 'font-semibold text-[var(--text)]' : 'border-[var(--line)] text-[var(--muted)]'}`}
              style={isPick ? { borderColor: color, boxShadow: `inset 0 0 0 1px ${color}` } : undefined}
            >
              {tool}
            </span>
          )
        })}
      </div>

      <p className="mt-4 border-t border-[var(--line)] pt-3 text-sm font-semibold text-[var(--text)]" aria-live="polite">
        {many ? 'Picks insert_batch. Task failed.' : 'Picks load_batch. Task passed.'}
      </p>
      <p className="mt-1 text-xs text-[var(--muted)]">Pass and fail come from the study. The tool names and the wrong pick are illustrative.</p>
    </div>
  )
}

const DISTRACTION = [
  { step: 10, action: 'Load batch 11', own: 10 },
  { step: 12, action: 'Load batch 12', own: 20 },
  { step: 14, action: 'Update PROGRESS.md', own: 35 },
  { step: 16, action: 'Re-read DECISIONS.md', own: 50 },
  { step: 18, action: 'Rewrite PLAN.md', own: 62 },
  { step: 20, action: 'Review earlier decisions', own: 74 },
  { step: 22, action: 'Update PROGRESS.md', own: 82 },
]

export function DistractionChart() {
  return (
    <figure className="not-prose my-8 rounded-2xl border border-[var(--line)] bg-[var(--card)] p-5 [--series-note:#ff8fc7] [.light_&]:[--series-note:#d97706]">
      <p className="text-sm font-semibold text-[var(--text)]">What fills the window, and what the agent does next</p>
      <div className="mt-2 mb-4 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[var(--muted)]">
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-sm bg-[var(--muted)]" /> the actual work
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-sm bg-[var(--series-note)]" /> the agent&apos;s own files
        </span>
      </div>

      <div className="space-y-3 sm:space-y-2">
        {DISTRACTION.map((row) => (
          <div key={row.step} className="grid grid-cols-[1fr_auto] items-center gap-x-3 sm:grid-cols-[180px_1fr_36px]">
            <span className="text-xs text-[var(--text)]">
              <span className="mr-2 font-mono text-[var(--muted)]">{row.step}</span>
              {row.action}
            </span>
            <span className="order-3 col-span-2 mt-1 flex h-3 gap-0.5 sm:order-none sm:col-span-1 sm:mt-0">
              <span className="rounded-l-[4px] bg-[var(--muted)]" style={{ width: `${100 - row.own}%` }} />
              <span className="rounded-r-[4px] bg-[var(--series-note)]" style={{ width: `${row.own}%` }} />
            </span>
            <span className="text-right font-mono text-xs text-[var(--text)]">{row.own}%</span>
          </div>
        ))}
      </div>

      <figcaption className="mt-4 border-t border-[var(--line)] pt-3 text-xs text-[var(--muted)]">
        Illustrative numbers. Batches loaded by the end: still 12 of 40.
      </figcaption>
    </figure>
  )
}
