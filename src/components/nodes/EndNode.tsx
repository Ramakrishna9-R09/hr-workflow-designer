import { Handle, Position, type Node, type NodeProps } from '@xyflow/react'
import { Flag } from 'lucide-react'

import { useWorkflowStore } from '../../store/workflowStore'
import type { EndNodeData } from '../../types'

const handleStyle = {
  background: '#f87171',
  border: '1px solid #b91c1c',
  borderRadius: 4,
  height: 10,
  width: 10,
}

export function EndNode({
  data,
  id,
  selected,
}: NodeProps<Node<EndNodeData>>): JSX.Element {
  const validationErrors = useWorkflowStore((state) => state.validationErrors)
  const issues = validationErrors.filter((error) => error.nodeId === id)
  const hasError = issues.some((issue) => issue.severity === 'error')

  return (
    <div
      className={`relative min-w-[240px] rounded-2xl border bg-gray-950/90 transition ${
        selected ? 'ring-2 ring-indigo-500/60 shadow-glow' : ''
      } ${hasError ? 'border-red-500/70' : 'border-red-500/35'}`}
    >
      {hasError ? (
        <div className="pointer-events-none absolute inset-0 rounded-2xl border border-red-500/60 animate-pulse" />
      ) : null}

      {issues.length > 0 ? (
        <div className="absolute -right-2 -top-2 flex h-7 min-w-7 items-center justify-center rounded-full border border-red-500/40 bg-red-500/15 px-2 text-xs font-semibold text-red-200">
          {issues.length}
        </div>
      ) : null}

      <Handle position={Position.Left} style={handleStyle} type="target" />

      <div className="flex items-start gap-3 p-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-500/15 text-red-200 ring-1 ring-red-500/30">
          <Flag className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <div className="text-[11px] font-semibold uppercase tracking-[0.3em] text-red-200/80">
            End
          </div>
          <div className="mt-2 line-clamp-2 text-sm font-semibold text-white">
            {data.endMessage || data.label}
          </div>
          <div className="mt-2 text-xs text-gray-500">
            Summary {data.summaryFlag ? 'enabled' : 'disabled'}
          </div>
        </div>
      </div>
    </div>
  )
}
