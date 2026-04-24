import {
  CheckCircle,
  ClipboardList,
  Flag,
  LoaderCircle,
  Play,
  XCircle,
  Zap,
} from 'lucide-react'

import type { SimulationStep } from '../../types'

function formatTimestamp(timestamp: number): string {
  return new Intl.DateTimeFormat([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).format(timestamp)
}

function getNodeIcon(step: SimulationStep): JSX.Element {
  switch (step.nodeType) {
    case 'start':
      return <Play className="h-4 w-4" />
    case 'task':
      return <ClipboardList className="h-4 w-4" />
    case 'approval':
      return <CheckCircle className="h-4 w-4" />
    case 'automated':
      return <Zap className="h-4 w-4" />
    case 'end':
      return <Flag className="h-4 w-4" />
  }
}

function getStatusBadge(step: SimulationStep): JSX.Element {
  switch (step.status) {
    case 'pending':
      return (
        <span className="rounded-full border border-gray-700 bg-gray-800 px-3 py-1 text-xs font-semibold text-gray-300">
          Pending
        </span>
      )
    case 'running':
      return (
        <span className="inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1 text-xs font-semibold text-blue-100">
          <LoaderCircle className="h-3.5 w-3.5 animate-spin" />
          Running
        </span>
      )
    case 'completed':
      return (
        <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-100">
          Completed
        </span>
      )
    case 'error':
      return (
        <span className="inline-flex items-center gap-2 rounded-full border border-red-500/30 bg-red-500/10 px-3 py-1 text-xs font-semibold text-red-100">
          <XCircle className="h-3.5 w-3.5" />
          Error
        </span>
      )
  }
}

export function ExecutionLog({
  steps,
}: {
  steps: SimulationStep[]
}): JSX.Element {
  if (steps.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-gray-700 bg-gray-950/60 px-4 py-6 text-sm text-gray-500">
        No execution steps yet. Run a simulation to watch the workflow execute.
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {steps.map((step) => (
        <div
          className="rounded-2xl border border-gray-800 bg-gray-950/70 px-4 py-4"
          key={`${step.nodeId}-${step.timestamp}`}
        >
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-gray-800 bg-gray-900 text-indigo-200">
                {getNodeIcon(step)}
              </div>
              <div>
                <p className="text-sm font-semibold text-white">{step.label}</p>
                <p className="mt-1 text-sm text-gray-400">{step.message}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {getStatusBadge(step)}
              <span className="text-xs font-medium uppercase tracking-[0.2em] text-gray-500">
                {formatTimestamp(step.timestamp)}
              </span>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
