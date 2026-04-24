import type { Edge, Node } from '@xyflow/react'

import type { SimulationResult, WorkflowNodeData } from '../types'

export async function simulateWorkflow(
  nodes: Node<WorkflowNodeData>[],
  edges: Edge[],
): Promise<SimulationResult> {
  const response = await fetch('/api/simulate', {
    body: JSON.stringify({ edges, nodes }),
    headers: {
      'Content-Type': 'application/json',
    },
    method: 'POST',
  })

  const result = (await response.json()) as SimulationResult

  if (!response.ok && result.errors.length === 0) {
    throw new Error('Workflow simulation failed.')
  }

  return result
}
