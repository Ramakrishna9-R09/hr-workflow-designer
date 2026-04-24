import {
  ChevronDown,
  ChevronUp,
  Download,
  Play,
  Trash2,
} from 'lucide-react'

import type { SimulationStatus } from '../../hooks/useSimulation'
import { useUiStore } from '../../store/uiStore'
import { useWorkflowStore } from '../../store/workflowStore'
import type {
  SimulationResult,
  SimulationStep,
  ValidationError,
} from '../../types'
import { downloadWorkflowJson } from '../../utils/workflowSerializer'
import { ExecutionLog } from './ExecutionLog'
import { ValidationErrors } from './ValidationErrors'

interface SimulationPanelProps {
  clearSimulation: () => void
  errors: ValidationError[]
  isOpen: boolean
  result: SimulationResult | null
  runSimulation: () => void | Promise<void>
  status: SimulationStatus
  steps: SimulationStep[]
}

function getStatusLabel(status: SimulationStatus): string {
  switch (status) {
    case 'running':
      return 'Running simulation'
    case 'complete':
      return 'Simulation complete'
    case 'error':
      return 'Simulation blocked'
    case 'idle':
      return 'Ready to simulate'
  }
}

export function SimulationPanel({
  clearSimulation,
  errors,
  isOpen,
  result,
  runSimulation,
  status,
  steps,
}: SimulationPanelProps): JSX.Element {
  const toggleSimulation = useUiStore((state) => state.toggleSimulation)
  const exportWorkflow = useWorkflowStore((state) => state.exportWorkflow)
  const workflowName = useWorkflowStore((state) => state.workflowName)

  return (
    <section
      className={`border-t border-gray-800 bg-gray-900 transition-all duration-200 ${
        isOpen ? 'h-[300px]' : 'h-16'
      }`}
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between gap-4 px-6 py-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-gray-400">
              Simulation Panel
            </p>
            <p className="mt-1 text-sm text-gray-300">{getStatusLabel(status)}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-400"
              onClick={() => {
                void runSimulation()
              }}
              type="button"
            >
              <Play className="h-4 w-4" />
              Run Simulation
            </button>

            <button
              className="inline-flex items-center gap-2 rounded-xl border border-gray-700 bg-gray-950 px-4 py-2 text-sm font-medium text-gray-200 transition hover:border-indigo-400 hover:text-white"
              onClick={() =>
                downloadWorkflowJson(workflowName, exportWorkflow())
              }
              type="button"
            >
              <Download className="h-4 w-4" />
              Export Workflow
            </button>

            <button
              className="inline-flex items-center gap-2 rounded-xl border border-gray-700 bg-gray-950 px-4 py-2 text-sm font-medium text-gray-200 transition hover:border-red-500/40 hover:text-white"
              onClick={clearSimulation}
              type="button"
            >
              <Trash2 className="h-4 w-4" />
              Clear
            </button>

            <button
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-gray-700 bg-gray-950 text-gray-300 transition hover:border-gray-600 hover:text-white"
              onClick={toggleSimulation}
              type="button"
            >
              {isOpen ? (
                <ChevronDown className="h-4 w-4" />
              ) : (
                <ChevronUp className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {isOpen ? (
          <div className="grid min-h-0 flex-1 gap-0 border-t border-gray-800 lg:grid-cols-[360px_minmax(0,1fr)]">
            <div className="overflow-y-auto border-b border-gray-800 px-5 py-4 lg:border-b-0 lg:border-r">
              <div>
                <h3 className="text-sm font-semibold uppercase tracking-[0.24em] text-gray-400">
                  Validation
                </h3>
                <div className="mt-4">
                  <ValidationErrors errors={errors} />
                </div>
              </div>

              <div className="mt-6 rounded-2xl border border-gray-800 bg-gray-950/70 px-4 py-4">
                <h4 className="text-sm font-semibold text-white">
                  Simulation Summary
                </h4>
                <p className="mt-2 text-sm text-gray-400">
                  {result?.success
                    ? `${result.steps.length} steps executed successfully.`
                    : 'Simulation will stop when blocking issues are detected.'}
                </p>
              </div>
            </div>

            <div className="overflow-y-auto px-5 py-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold uppercase tracking-[0.24em] text-gray-400">
                  Execution Log
                </h3>
                <span className="rounded-full border border-gray-800 bg-gray-950 px-3 py-1 text-xs text-gray-500">
                  {steps.length} visible steps
                </span>
              </div>

              <div className="mt-4">
                <ExecutionLog steps={steps} />
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </section>
  )
}
