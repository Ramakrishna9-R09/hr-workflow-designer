import {
  addEdge,
  applyEdgeChanges,
  applyNodeChanges,
  type Connection,
  type Edge,
  type EdgeChange,
  type NodeChange,
} from '@xyflow/react'

import { useWorkflowStore } from '../store/workflowStore'

const defaultEdgeOptions = {
  animated: true,
  style: {
    stroke: '#818cf8',
    strokeWidth: 2,
  },
  type: 'smoothstep',
} as const

export function useWorkflow() {
  const addNode = useWorkflowStore((state) => state.addNode)
  const autoLayout = useWorkflowStore((state) => state.autoLayout)
  const canRedo = useWorkflowStore((state) => state.canRedo)
  const canUndo = useWorkflowStore((state) => state.canUndo)
  const deleteEdge = useWorkflowStore((state) => state.deleteEdge)
  const deleteNode = useWorkflowStore((state) => state.deleteNode)
  const edges = useWorkflowStore((state) => state.edges)
  const exportWorkflow = useWorkflowStore((state) => state.exportWorkflow)
  const nodes = useWorkflowStore((state) => state.nodes)
  const redo = useWorkflowStore((state) => state.redo)
  const selectedNodeId = useWorkflowStore((state) => state.selectedNodeId)
  const setEdges = useWorkflowStore((state) => state.setEdges)
  const setNodes = useWorkflowStore((state) => state.setNodes)
  const setSelectedNode = useWorkflowStore((state) => state.setSelectedNode)
  const undo = useWorkflowStore((state) => state.undo)
  const validateWorkflow = useWorkflowStore((state) => state.validateWorkflow)
  const validationErrors = useWorkflowStore((state) => state.validationErrors)
  const workflowName = useWorkflowStore((state) => state.workflowName)
  const selectedNode = nodes.find((node) => node.id === selectedNodeId) ?? null

  const connectNodes = (connection: Connection): void => {
    if (!connection.source || !connection.target) {
      return
    }

    const hasDuplicateEdge = edges.some(
      (edge) =>
        edge.source === connection.source &&
        edge.target === connection.target &&
        edge.sourceHandle === connection.sourceHandle &&
        edge.targetHandle === connection.targetHandle,
    )

    if (hasDuplicateEdge) {
      return
    }

    const nextEdges = addEdge(
      {
        ...connection,
        ...defaultEdgeOptions,
        id: `${connection.source}-${connection.target}-${crypto.randomUUID()}`,
      },
      edges,
    ) as Edge[]

    setEdges(nextEdges)
  }

  const onNodesChange = (changes: NodeChange[]): void => {
    const shouldRecordHistory = changes.some(
      (change) => change.type === 'position' && change.dragging !== true,
    )

    setNodes(applyNodeChanges(changes, nodes) as typeof nodes, {
      recordHistory: shouldRecordHistory,
    })
  }

  const onEdgesChange = (changes: EdgeChange<Edge>[]): void => {
    setEdges(applyEdgeChanges(changes, edges) as Edge[])
  }

  return {
    addNode,
    autoLayout,
    canRedo,
    canUndo,
    connectNodes,
    deleteEdge,
    deleteNode,
    edges,
    exportWorkflow,
    nodes,
    onEdgesChange,
    onNodesChange,
    redo,
    selectedNode,
    selectedNodeId,
    setEdges,
    setNodes,
    setSelectedNode,
    undo,
    validateWorkflow,
    validationErrors,
    workflowName,
  }
}
