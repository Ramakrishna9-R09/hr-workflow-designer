import { AlertTriangle, Play, Sparkles } from 'lucide-react'

import type { SimulationStatus } from '../../hooks/useSimulation'
import { useWorkflowStore } from '../../store/workflowStore'

interface HeaderProps {
  onRunSimulation: () => void | Promise<void>
  simulationStatus: SimulationStatus
}

function getStatusLabel(status: SimulationStatus): string {
  switch (status) {
    case 'running':
      return 'Simulating'
    case 'complete':
      return 'Simulation complete'
    case 'error':
      return 'Simulation blocked'
    case 'idle':
      return 'Ready'
  }
}

export function Header({
  onRunSimulation,
  simulationStatus,
}: HeaderProps): JSX.Element {
  const workflowName = useWorkflowStore((state) => state.workflowName)
  const errorCount = useWorkflowStore(
    (state) =>
      state.validationErrors.filter((error) => error.severity === 'error').length,
  )
  const warningCount = useWorkflowStore(
    (state) =>
      state.validationErrors.filter((error) => error.severity === 'warning').length,
  )

  return (
    <header className="border-b border-gray-800 bg-gray-950/95 px-6 py-4 backdrop-blur">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-indigo-500/30 bg-indigo-500/15 text-indigo-300 shadow-glow">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.35em] text-indigo-300/80">
              HR Workflow Designer
            </p>
            <h1 className="mt-1 text-2xl font-semibold text-white">
              {workflowName}
            </h1>
            <p className="mt-1 text-sm text-gray-400">
              Build approval-heavy HR workflows with mock automation and execution
              tracing.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="rounded-full border border-gray-800 bg-gray-900/80 px-4 py-2 text-sm text-gray-300">
            {getStatusLabel(simulationStatus)}
          </div>

          <div className="flex items-center gap-2 rounded-full border border-amber-500/20 bg-amber-500/10 px-4 py-2 text-sm text-amber-100">
            <AlertTriangle className="h-4 w-4" />
            <span>
              {errorCount} errors
              {warningCount > 0 ? `, ${warningCount} warnings` : ''}
            </span>
          </div>

          <button
            className="inline-flex items-center gap-2 rounded-full bg-indigo-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-400"
            onClick={() => {
              void onRunSimulation()
            }}
            type="button"
          >
            <Play className="h-4 w-4" />
            Run Simulation
          </button>
        </div>
      </div>
    </header>
  )
}
