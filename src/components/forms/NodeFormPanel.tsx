import type { Node } from '@xyflow/react'
import { X } from 'lucide-react'

import { useWorkflowStore } from '../../store/workflowStore'
import type {
  ApprovalNodeData,
  AutomatedStepNodeData,
  EndNodeData,
  StartNodeData,
  TaskNodeData,
  WorkflowNodeData,
} from '../../types'
import { ApprovalNodeForm } from './ApprovalNodeForm'
import { AutomatedStepNodeForm } from './AutomatedStepNodeForm'
import { EndNodeForm } from './EndNodeForm'
import { StartNodeForm } from './StartNodeForm'
import { TaskNodeForm } from './TaskNodeForm'

function renderForm(node: Node<WorkflowNodeData>): JSX.Element {
  switch (node.data.nodeType) {
    case 'start':
      return <StartNodeForm node={node as Node<StartNodeData>} />
    case 'task':
      return <TaskNodeForm node={node as Node<TaskNodeData>} />
    case 'approval':
      return <ApprovalNodeForm node={node as Node<ApprovalNodeData>} />
    case 'automated':
      return <AutomatedStepNodeForm node={node as Node<AutomatedStepNodeData>} />
    case 'end':
      return <EndNodeForm node={node as Node<EndNodeData>} />
  }
}

export function NodeFormPanel(): JSX.Element | null {
  const selectedNode = useWorkflowStore((state) =>
    state.nodes.find((node) => node.id === state.selectedNodeId),
  )
  const setSelectedNode = useWorkflowStore((state) => state.setSelectedNode)

  if (!selectedNode) {
    return null
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-start justify-between border-b border-gray-800 px-5 py-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-gray-400">
            Node Editor
          </p>
          <h2 className="mt-2 text-lg font-semibold text-white">
            {selectedNode.data.label}
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            {selectedNode.data.nodeType} node
          </p>
        </div>

        <button
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-gray-700 bg-gray-950 text-gray-300 transition hover:border-gray-600 hover:text-white"
          onClick={() => setSelectedNode(null)}
          type="button"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-5 py-5">{renderForm(selectedNode)}</div>
    </div>
  )
}
