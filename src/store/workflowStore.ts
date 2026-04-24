import type { Edge, Node, XYPosition } from '@xyflow/react'
import { create } from 'zustand'

import type {
  ApprovalNodeData,
  AutomatedStepNodeData,
  EndNodeData,
  NodeType,
  StartNodeData,
  TaskNodeData,
  ValidationError,
  WorkflowNodeData,
} from '../types'
import { applyAutoLayout, validateWorkflow as validateWorkflowGraph } from '../utils/graphUtils'
import {
  deserializeWorkflow,
  serializeWorkflow,
} from '../utils/workflowSerializer'

export const flowNodeTypeByNodeType = {
  approval: 'approvalNode',
  automated: 'automatedNode',
  end: 'endNode',
  start: 'startNode',
  task: 'taskNode',
} as const

interface WorkflowSnapshot {
  workflowName: string
  nodes: Node<WorkflowNodeData>[]
  edges: Edge[]
}

interface WorkflowState {
  workflowName: string
  nodes: Node<WorkflowNodeData>[]
  edges: Edge[]
  selectedNodeId: string | null
  validationErrors: ValidationError[]
  past: WorkflowSnapshot[]
  future: WorkflowSnapshot[]
  canUndo: boolean
  canRedo: boolean
  addNode: (type: NodeType, position: XYPosition) => void
  updateNodeData: (
    nodeId: string,
    data: Partial<WorkflowNodeData>,
  ) => void
  setSelectedNode: (id: string | null) => void
  deleteNode: (id: string) => void
  deleteEdge: (id: string) => void
  setEdges: (edges: Edge[]) => void
  setNodes: (
    nodes: Node<WorkflowNodeData>[],
    options?: { recordHistory?: boolean },
  ) => void
  validateWorkflow: () => ValidationError[]
  importWorkflow: (json: string) => void
  exportWorkflow: () => string
  setWorkflowName: (name: string) => void
  undo: () => void
  redo: () => void
  autoLayout: () => void
}

const HISTORY_LIMIT = 50
const DEFAULT_WORKFLOW_NAME = 'Employee Onboarding Workflow'

function cloneSnapshot(snapshot: WorkflowSnapshot): WorkflowSnapshot {
  return {
    workflowName: snapshot.workflowName,
    nodes: structuredClone(snapshot.nodes),
    edges: structuredClone(snapshot.edges),
  }
}

function deriveNodeLabel(data: WorkflowNodeData): string {
  switch (data.nodeType) {
    case 'start':
    case 'task':
    case 'approval':
    case 'automated':
      return data.title.trim() || data.label
    case 'end':
      return data.endMessage.trim() || 'End'
  }
}

function withDerivedLabel(data: WorkflowNodeData): WorkflowNodeData {
  return {
    ...data,
    label: deriveNodeLabel(data),
  }
}

function createDefaultNodeData(nodeType: NodeType): WorkflowNodeData {
  switch (nodeType) {
    case 'start':
      return {
        label: 'Start',
        metadata: [],
        nodeType: 'start',
        title: 'Start',
      } satisfies StartNodeData
    case 'task':
      return {
        assignee: '',
        customFields: [],
        description: '',
        dueDate: '',
        label: 'Task',
        nodeType: 'task',
        title: 'New Task',
      } satisfies TaskNodeData
    case 'approval':
      return {
        approverRole: 'Manager',
        autoApproveThreshold: 50,
        label: 'Approval',
        nodeType: 'approval',
        title: 'Approval Gate',
      } satisfies ApprovalNodeData
    case 'automated':
      return {
        actionId: '',
        actionParams: {},
        label: 'Automation',
        nodeType: 'automated',
        title: 'Automated Step',
      } satisfies AutomatedStepNodeData
    case 'end':
      return {
        endMessage: 'Workflow complete',
        label: 'Workflow complete',
        nodeType: 'end',
        summaryFlag: true,
      } satisfies EndNodeData
  }
}

function createWorkflowNode(
  nodeType: NodeType,
  position: XYPosition,
  id = `${nodeType}-${crypto.randomUUID()}`,
): Node<WorkflowNodeData> {
  const data = withDerivedLabel(createDefaultNodeData(nodeType))

  return {
    data,
    id,
    position,
    type: flowNodeTypeByNodeType[nodeType],
  }
}

function normalizeNode(node: Node<WorkflowNodeData>): Node<WorkflowNodeData> {
  const data = withDerivedLabel(node.data)

  return {
    ...node,
    data,
    type: node.type ?? flowNodeTypeByNodeType[data.nodeType],
  }
}

const initialNodes: Node<WorkflowNodeData>[] = [
  createWorkflowNode('start', { x: 80, y: 120 }, 'start-1'),
  createWorkflowNode('end', { x: 440, y: 120 }, 'end-1'),
]

const initialEdges: Edge[] = [
  {
    animated: true,
    id: 'edge-start-end',
    source: 'start-1',
    target: 'end-1',
    type: 'smoothstep',
  },
]

function snapshotFromState(state: {
  workflowName: string
  nodes: Node<WorkflowNodeData>[]
  edges: Edge[]
}): WorkflowSnapshot {
  return cloneSnapshot({
    workflowName: state.workflowName,
    nodes: state.nodes,
    edges: state.edges,
  })
}

function buildHistory(past: WorkflowSnapshot[], current: WorkflowSnapshot): WorkflowSnapshot[] {
  return [...past, cloneSnapshot(current)].slice(-HISTORY_LIMIT)
}

export const useWorkflowStore = create<WorkflowState>((set, get) => {
  const commit = (
    partial: Partial<
      Pick<
        WorkflowState,
        'workflowName' | 'nodes' | 'edges' | 'selectedNodeId'
      >
    >,
    recordHistory: boolean,
  ): void => {
    const current = get()
    const hasSelectedNodeId = Object.prototype.hasOwnProperty.call(
      partial,
      'selectedNodeId',
    )
    const hasWorkflowName = Object.prototype.hasOwnProperty.call(
      partial,
      'workflowName',
    )

    const nodes = (partial.nodes ?? current.nodes).map(normalizeNode)
    const edges = structuredClone(partial.edges ?? current.edges)
    const workflowName = hasWorkflowName
      ? partial.workflowName ?? DEFAULT_WORKFLOW_NAME
      : current.workflowName
    const selectedNodeId = hasSelectedNodeId
      ? partial.selectedNodeId ?? null
      : current.selectedNodeId
    const nextSelectedNodeId =
      selectedNodeId && nodes.some((node) => node.id === selectedNodeId)
        ? selectedNodeId
        : null
    const validationErrors = validateWorkflowGraph(nodes, edges)
    const past = recordHistory
      ? buildHistory(current.past, snapshotFromState(current))
      : current.past

    set({
      canRedo: recordHistory ? false : current.canRedo,
      canUndo: past.length > 0,
      edges,
      future: recordHistory ? [] : current.future,
      nodes,
      past,
      selectedNodeId: nextSelectedNodeId,
      validationErrors,
      workflowName,
    })
  }

  return {
    addNode: (type, position) => {
      const current = get()
      const nextNode = createWorkflowNode(type, position)

      commit(
        {
          nodes: [...current.nodes, nextNode],
          selectedNodeId: nextNode.id,
        },
        true,
      )
    },
    autoLayout: () => {
      const current = get()
      const layout = applyAutoLayout(current.nodes, current.edges)

      commit({ edges: layout.edges, nodes: layout.nodes }, true)
    },
    canRedo: false,
    canUndo: false,
    deleteEdge: (id) => {
      const current = get()

      commit(
        {
          edges: current.edges.filter((edge) => edge.id !== id),
        },
        true,
      )
    },
    deleteNode: (id) => {
      const current = get()

      commit(
        {
          edges: current.edges.filter(
            (edge) => edge.source !== id && edge.target !== id,
          ),
          nodes: current.nodes.filter((node) => node.id !== id),
          selectedNodeId: current.selectedNodeId === id ? null : current.selectedNodeId,
        },
        true,
      )
    },
    edges: initialEdges,
    exportWorkflow: () => {
      const current = get()

      return serializeWorkflow(current.workflowName, current.nodes, current.edges)
    },
    future: [],
    importWorkflow: (json) => {
      const workflow = deserializeWorkflow(json)

      commit(
        {
          edges: workflow.edges,
          nodes: workflow.nodes,
          selectedNodeId: null,
          workflowName: workflow.workflowName,
        },
        true,
      )
    },
    nodes: initialNodes,
    past: [],
    redo: () => {
      const current = get()
      const nextSnapshot = current.future.at(-1)

      if (!nextSnapshot) {
        return
      }

      const past = buildHistory(current.past, snapshotFromState(current))
      const future = current.future.slice(0, -1)
      const validationErrors = validateWorkflowGraph(
        nextSnapshot.nodes,
        nextSnapshot.edges,
      )

      set({
        canRedo: future.length > 0,
        canUndo: true,
        edges: structuredClone(nextSnapshot.edges),
        future,
        nodes: structuredClone(nextSnapshot.nodes),
        past,
        selectedNodeId: null,
        validationErrors,
        workflowName: nextSnapshot.workflowName,
      })
    },
    selectedNodeId: null,
    setEdges: (edges) => {
      commit({ edges }, true)
    },
    setNodes: (nodes, options) => {
      const current = get()
      const normalizedNodes = nodes.map(normalizeNode)
      const shouldRecordHistory = options?.recordHistory ?? false

      if (shouldRecordHistory) {
        commit({ nodes: normalizedNodes }, true)
        return
      }

      set({
        nodes: normalizedNodes,
        selectedNodeId:
          current.selectedNodeId &&
          normalizedNodes.some((node) => node.id === current.selectedNodeId)
            ? current.selectedNodeId
            : null,
        validationErrors: validateWorkflowGraph(normalizedNodes, current.edges),
      })
    },
    setSelectedNode: (id) => {
      set({ selectedNodeId: id })
    },
    setWorkflowName: (name) => {
      commit({ workflowName: name || DEFAULT_WORKFLOW_NAME }, true)
    },
    undo: () => {
      const current = get()
      const previousSnapshot = current.past.at(-1)

      if (!previousSnapshot) {
        return
      }

      const past = current.past.slice(0, -1)
      const future = [...current.future, snapshotFromState(current)].slice(-HISTORY_LIMIT)
      const validationErrors = validateWorkflowGraph(
        previousSnapshot.nodes,
        previousSnapshot.edges,
      )

      set({
        canRedo: true,
        canUndo: past.length > 0,
        edges: structuredClone(previousSnapshot.edges),
        future,
        nodes: structuredClone(previousSnapshot.nodes),
        past,
        selectedNodeId: null,
        validationErrors,
        workflowName: previousSnapshot.workflowName,
      })
    },
    updateNodeData: (nodeId, data) => {
      const current = get()

      commit(
        {
          nodes: current.nodes.map((node) => {
            if (node.id !== nodeId) {
              return node
            }

            return {
              ...node,
              data: withDerivedLabel({
                ...node.data,
                ...data,
              } as WorkflowNodeData),
            }
          }),
        },
        true,
      )
    },
    validateWorkflow: () => {
      const current = get()
      const validationErrors = validateWorkflowGraph(current.nodes, current.edges)

      set({ validationErrors })

      return validationErrors
    },
    validationErrors: validateWorkflowGraph(initialNodes, initialEdges),
    workflowName: DEFAULT_WORKFLOW_NAME,
  }
})
