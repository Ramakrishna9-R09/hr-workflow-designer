import type { Edge, Node } from '@xyflow/react'
import dagre from 'dagre'

import type { ValidationError, WorkflowNodeData } from '../types'

const NODE_WIDTH = 260
const NODE_HEIGHT = 112

function buildAdjacency(edges: Edge[]): Map<string, string[]> {
  const adjacency = new Map<string, string[]>()

  edges.forEach((edge) => {
    const current = adjacency.get(edge.source) ?? []
    adjacency.set(edge.source, [...current, edge.target])
  })

  return adjacency
}

function buildIncoming(edges: Edge[]): Map<string, string[]> {
  const incoming = new Map<string, string[]>()

  edges.forEach((edge) => {
    const current = incoming.get(edge.target) ?? []
    incoming.set(edge.target, [...current, edge.source])
  })

  return incoming
}

export function detectCycle(
  nodes: Node<WorkflowNodeData>[],
  edges: Edge[],
): boolean {
  const adjacency = buildAdjacency(edges)
  const visiting = new Set<string>()
  const visited = new Set<string>()

  const walk = (nodeId: string): boolean => {
    if (visiting.has(nodeId)) {
      return true
    }

    if (visited.has(nodeId)) {
      return false
    }

    visiting.add(nodeId)

    for (const nextNodeId of adjacency.get(nodeId) ?? []) {
      if (walk(nextNodeId)) {
        return true
      }
    }

    visiting.delete(nodeId)
    visited.add(nodeId)

    return false
  }

  return nodes.some(({ id }) => walk(id))
}

export function findDisconnectedNodes(
  nodes: Node<WorkflowNodeData>[],
  edges: Edge[],
): string[] {
  if (nodes.length === 0) {
    return []
  }

  const startNodes = nodes.filter((node) => node.data.nodeType === 'start')

  if (startNodes.length === 0) {
    return nodes.map((node) => node.id)
  }

  const adjacency = buildAdjacency(edges)
  const visited = new Set<string>()
  const queue = startNodes.map((node) => node.id)

  while (queue.length > 0) {
    const currentNodeId = queue.shift()

    if (!currentNodeId || visited.has(currentNodeId)) {
      continue
    }

    visited.add(currentNodeId)

    for (const nextNodeId of adjacency.get(currentNodeId) ?? []) {
      if (!visited.has(nextNodeId)) {
        queue.push(nextNodeId)
      }
    }
  }

  return nodes
    .filter((node) => !visited.has(node.id))
    .map((node) => node.id)
}

export function getTopologicalOrder(
  nodes: Node<WorkflowNodeData>[],
  edges: Edge[],
): Node<WorkflowNodeData>[] {
  const nodeLookup = new Map(nodes.map((node) => [node.id, node]))
  const adjacency = buildAdjacency(edges)
  const incomingCount = new Map<string, number>()

  nodes.forEach((node) => incomingCount.set(node.id, 0))
  edges.forEach((edge) => {
    incomingCount.set(edge.target, (incomingCount.get(edge.target) ?? 0) + 1)
  })

  const queue = nodes
    .filter((node) => (incomingCount.get(node.id) ?? 0) === 0)
    .map((node) => node.id)
  const ordered: Node<WorkflowNodeData>[] = []

  while (queue.length > 0) {
    const currentNodeId = queue.shift()

    if (!currentNodeId) {
      continue
    }

    const currentNode = nodeLookup.get(currentNodeId)

    if (!currentNode) {
      continue
    }

    ordered.push(currentNode)

    for (const nextNodeId of adjacency.get(currentNodeId) ?? []) {
      const nextIncomingCount = (incomingCount.get(nextNodeId) ?? 0) - 1
      incomingCount.set(nextNodeId, nextIncomingCount)

      if (nextIncomingCount === 0) {
        queue.push(nextNodeId)
      }
    }
  }

  return ordered.length === nodes.length ? ordered : nodes
}

export function applyAutoLayout(
  nodes: Node<WorkflowNodeData>[],
  edges: Edge[],
): { nodes: Node<WorkflowNodeData>[]; edges: Edge[] } {
  const layoutGraph = new dagre.graphlib.Graph()
  layoutGraph.setDefaultEdgeLabel(() => ({}))
  layoutGraph.setGraph({
    rankdir: 'LR',
    marginx: 32,
    marginy: 32,
    nodesep: 36,
    ranksep: 88,
  })

  nodes.forEach((node) => {
    layoutGraph.setNode(node.id, { width: NODE_WIDTH, height: NODE_HEIGHT })
  })

  edges.forEach((edge) => {
    layoutGraph.setEdge(edge.source, edge.target)
  })

  dagre.layout(layoutGraph)

  return {
    edges,
    nodes: nodes.map((node) => {
      const layoutNode = layoutGraph.node(node.id)

      return {
        ...node,
        position: {
          x: (layoutNode?.x ?? node.position.x + NODE_WIDTH / 2) - NODE_WIDTH / 2,
          y: (layoutNode?.y ?? node.position.y + NODE_HEIGHT / 2) - NODE_HEIGHT / 2,
        },
      }
    }),
  }
}

export function validateWorkflow(
  nodes: Node<WorkflowNodeData>[],
  edges: Edge[],
): ValidationError[] {
  const errors: ValidationError[] = []
  const incoming = buildIncoming(edges)
  const adjacency = buildAdjacency(edges)
  const startNodes = nodes.filter((node) => node.data.nodeType === 'start')
  const endNodes = nodes.filter((node) => node.data.nodeType === 'end')

  if (startNodes.length !== 1) {
    errors.push({
      message:
        startNodes.length === 0
          ? 'Workflow requires exactly one Start node.'
          : 'Workflow can only contain one Start node.',
      severity: 'error',
    })
  }

  if (endNodes.length === 0) {
    errors.push({
      message: 'Workflow requires at least one End node.',
      severity: 'error',
    })
  }

  startNodes.forEach((node) => {
    if ((incoming.get(node.id) ?? []).length > 0) {
      errors.push({
        nodeId: node.id,
        message: 'Start nodes cannot have incoming connections.',
        severity: 'error',
      })
    }
  })

  endNodes.forEach((node) => {
    if ((adjacency.get(node.id) ?? []).length > 0) {
      errors.push({
        nodeId: node.id,
        message: 'End nodes cannot have outgoing connections.',
        severity: 'error',
      })
    }
  })

  if (detectCycle(nodes, edges)) {
    errors.push({
      message: 'Cycles are not supported in this workflow.',
      severity: 'error',
    })
  }

  findDisconnectedNodes(nodes, edges).forEach((nodeId) => {
    errors.push({
      nodeId,
      message: 'Node is disconnected from the main workflow path.',
      severity: 'warning',
    })
  })

  nodes.forEach((node) => {
    if (node.data.nodeType === 'task' && !node.data.title.trim()) {
      errors.push({
        nodeId: node.id,
        message: 'Task nodes require a title.',
        severity: 'error',
      })
    }
  })

  return errors
}
