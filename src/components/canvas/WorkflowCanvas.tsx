import {
  Background,
  BackgroundVariant,
  Controls,
  MiniMap,
  ReactFlow,
  ReactFlowProvider,
  type Node,
} from '@xyflow/react'

import { useDragAndDrop } from '../../hooks/useDragAndDrop'
import { useWorkflow } from '../../hooks/useWorkflow'
import type { WorkflowNodeData } from '../../types'
import { ApprovalNode } from '../nodes/ApprovalNode'
import { AutomatedStepNode } from '../nodes/AutomatedStepNode'
import { EndNode } from '../nodes/EndNode'
import { StartNode } from '../nodes/StartNode'
import { TaskNode } from '../nodes/TaskNode'
import { CanvasToolbar } from './CanvasToolbar'

const nodeTypes = {
  approvalNode: ApprovalNode,
  automatedNode: AutomatedStepNode,
  endNode: EndNode,
  startNode: StartNode,
  taskNode: TaskNode,
}

const defaultEdgeOptions = {
  animated: true,
  style: {
    stroke: '#818cf8',
    strokeWidth: 2,
  },
  type: 'smoothstep',
} as const

function getMiniMapColor(node: Node): string {
  const data = node.data as WorkflowNodeData

  switch (data.nodeType) {
    case 'start':
      return '#10b981'
    case 'task':
      return '#3b82f6'
    case 'approval':
      return '#f59e0b'
    case 'automated':
      return '#a855f7'
    case 'end':
      return '#ef4444'
  }
}

function WorkflowCanvasInner(): JSX.Element {
  const workflow = useWorkflow()
  const { onDragOver, onDrop } = useDragAndDrop(workflow.addNode)

  return (
    <div className="relative h-full w-full bg-gray-950">
      <ReactFlow
        className="bg-[#0a0a0f]"
        defaultEdgeOptions={defaultEdgeOptions}
        edges={workflow.edges}
        fitView
        minZoom={0.4}
        nodeTypes={nodeTypes}
        nodes={workflow.nodes}
        onConnect={workflow.connectNodes}
        onDragOver={onDragOver}
        onDrop={onDrop}
        onEdgesChange={workflow.onEdgesChange}
        onEdgesDelete={(deletedEdges) => {
          deletedEdges.forEach((edge) => workflow.deleteEdge(edge.id))
        }}
        onInit={(instance) => {
          void instance.fitView({
            duration: 350,
            padding: 0.18,
          })
        }}
        onNodeClick={(_, node) => workflow.setSelectedNode(node.id)}
        onNodesChange={workflow.onNodesChange}
        onNodesDelete={(deletedNodes) => {
          deletedNodes.forEach((node) => workflow.deleteNode(node.id))
        }}
        onPaneClick={() => workflow.setSelectedNode(null)}
        proOptions={{ hideAttribution: true }}
      >
        <CanvasToolbar />

        <Background
          color="#1f2937"
          gap={22}
          size={1.1}
          variant={BackgroundVariant.Dots}
        />

        <MiniMap
          className="!bg-gray-900"
          maskColor="rgba(15, 23, 42, 0.65)"
          nodeColor={getMiniMapColor}
          pannable
          zoomable
        />

        <Controls className="!border-gray-800 !bg-gray-900 !text-gray-200" />
      </ReactFlow>
    </div>
  )
}

export function WorkflowCanvas(): JSX.Element {
  return (
    <ReactFlowProvider>
      <WorkflowCanvasInner />
    </ReactFlowProvider>
  )
}
