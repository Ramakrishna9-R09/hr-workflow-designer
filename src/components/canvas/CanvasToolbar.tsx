import {
  Maximize2,
  Network,
  Redo2,
  ScanSearch,
  Undo2,
} from 'lucide-react'
import { useReactFlow } from '@xyflow/react'

import { useWorkflow } from '../../hooks/useWorkflow'

export function CanvasToolbar(): JSX.Element {
  const { fitView } = useReactFlow()
  const {
    autoLayout,
    canRedo,
    canUndo,
    redo,
    undo,
    validateWorkflow,
    validationErrors,
  } = useWorkflow()

  return (
    <div className="pointer-events-none absolute left-4 top-4 z-10">
      <div className="pointer-events-auto flex items-center gap-2 rounded-2xl border border-gray-800 bg-gray-900/85 p-2 shadow-2xl backdrop-blur">
        <button
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-gray-800 bg-gray-950 text-gray-300 transition hover:border-gray-700 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
          disabled={!canUndo}
          onClick={undo}
          title="Undo"
          type="button"
        >
          <Undo2 className="h-4 w-4" />
        </button>

        <button
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-gray-800 bg-gray-950 text-gray-300 transition hover:border-gray-700 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
          disabled={!canRedo}
          onClick={redo}
          title="Redo"
          type="button"
        >
          <Redo2 className="h-4 w-4" />
        </button>

        <button
          className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-gray-800 bg-gray-950 px-3 text-sm font-medium text-gray-200 transition hover:border-gray-700 hover:text-white"
          onClick={autoLayout}
          type="button"
        >
          <Network className="h-4 w-4" />
          Auto Layout
        </button>

        <button
          className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-gray-800 bg-gray-950 px-3 text-sm font-medium text-gray-200 transition hover:border-gray-700 hover:text-white"
          onClick={() => {
            void fitView({
              duration: 350,
              padding: 0.18,
            })
          }}
          type="button"
        >
          <Maximize2 className="h-4 w-4" />
          Fit
        </button>

        <button
          className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-gray-800 bg-gray-950 px-3 text-sm font-medium text-gray-200 transition hover:border-gray-700 hover:text-white"
          onClick={validateWorkflow}
          type="button"
        >
          <ScanSearch className="h-4 w-4" />
          Validate
        </button>

        <div className="rounded-xl border border-indigo-500/20 bg-indigo-500/10 px-3 py-2 text-sm text-indigo-100">
          {validationErrors.length} issues
        </div>
      </div>
    </div>
  )
}
