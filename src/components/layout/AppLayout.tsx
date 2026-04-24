import type { SimulationStatus } from '../../hooks/useSimulation'
import { useWorkflowStore } from '../../store/workflowStore'
import type { SimulationResult, SimulationStep, ValidationError } from '../../types'
import { WorkflowCanvas } from '../canvas/WorkflowCanvas'
import { NodeFormPanel } from '../forms/NodeFormPanel'
import { NodePalette } from '../sidebar/NodePalette'
import { SimulationPanel } from '../simulation/SimulationPanel'
import { Header } from './Header'

interface AppLayoutProps {
  clearSimulation: () => void
  displayedSteps: SimulationStep[]
  errors: ValidationError[]
  isSimulationOpen: boolean
  result: SimulationResult | null
  runSimulation: () => void | Promise<void>
  status: SimulationStatus
}

export function AppLayout({
  clearSimulation,
  displayedSteps,
  errors,
  isSimulationOpen,
  result,
  runSimulation,
  status,
}: AppLayoutProps): JSX.Element {
  const hasSelectedNode = useWorkflowStore(
    (state) => state.selectedNodeId !== null,
  )

  return (
    <div className="grid h-screen grid-rows-[auto_1fr_auto] bg-gray-950 text-gray-100">
      <Header onRunSimulation={runSimulation} simulationStatus={status} />

      <div className="flex min-h-0">
        <aside className="w-[280px] border-r border-gray-800 bg-gray-900">
          <NodePalette />
        </aside>

        <main className="min-w-0 flex-1 bg-gray-950">
          <WorkflowCanvas />
        </main>

        <aside
          className={`overflow-hidden border-l border-gray-800 bg-gray-900 transition-all duration-200 ${
            hasSelectedNode
              ? 'w-[320px] opacity-100'
              : 'w-0 border-l-0 opacity-0'
          }`}
        >
          {hasSelectedNode ? <NodeFormPanel /> : null}
        </aside>
      </div>

      <SimulationPanel
        clearSimulation={clearSimulation}
        errors={errors}
        isOpen={isSimulationOpen}
        result={result}
        runSimulation={runSimulation}
        status={status}
        steps={displayedSteps}
      />
    </div>
  )
}
