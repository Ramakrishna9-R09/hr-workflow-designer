import type { Edge, Node } from '@xyflow/react'
import { delay, http, HttpResponse } from 'msw'

import type {
  AutomationAction,
  SimulationResult,
  SimulationStep,
  WorkflowNodeData,
} from '../types'
import {
  detectCycle,
  findDisconnectedNodes,
  getTopologicalOrder,
} from '../utils/graphUtils'

const automations: AutomationAction[] = [
  {
    id: 'send_email',
    label: 'Send Email',
    params: ['to', 'subject', 'body'],
  },
  {
    id: 'generate_doc',
    label: 'Generate Document',
    params: ['template', 'recipient'],
  },
  {
    id: 'notify_slack',
    label: 'Notify Slack',
    params: ['channel', 'message'],
  },
  {
    id: 'update_hris',
    label: 'Update HRIS',
    params: ['employeeId', 'field', 'value'],
  },
  {
    id: 'schedule_meeting',
    label: 'Schedule Meeting',
    params: ['attendees', 'subject', 'date'],
  },
]

function getNodeLabel(node: Node<WorkflowNodeData>): string {
  switch (node.data.nodeType) {
    case 'start':
    case 'task':
    case 'approval':
    case 'automated':
      return node.data.title.trim() || node.data.label
    case 'end':
      return node.data.endMessage.trim() || node.data.label
  }
}

function getStepMessage(node: Node<WorkflowNodeData>): string {
  switch (node.data.nodeType) {
    case 'start':
      return 'Workflow trigger accepted and execution started.'
    case 'task':
      return node.data.assignee.trim()
        ? `Task assigned to ${node.data.assignee}.`
        : 'Manual task queued for assignment.'
    case 'approval':
      return `Approval routed to ${node.data.approverRole}.`
    case 'automated':
      return node.data.actionId.trim()
        ? `Automation "${node.data.actionId}" executed successfully.`
        : 'Automated action completed.'
    case 'end':
      return node.data.endMessage.trim() || 'Workflow ended successfully.'
  }
}

function validateSimulationGraph(
  nodes: Node<WorkflowNodeData>[],
  edges: Edge[],
): string[] {
  const errors: string[] = []
  const startNodeCount = nodes.filter(
    (node) => node.data.nodeType === 'start',
  ).length
  const endNodeCount = nodes.filter(
    (node) => node.data.nodeType === 'end',
  ).length

  if (startNodeCount !== 1) {
    errors.push('Simulation requires exactly one Start node.')
  }

  if (endNodeCount === 0) {
    errors.push('Simulation requires at least one End node.')
  }

  if (findDisconnectedNodes(nodes, edges).length > 0) {
    errors.push('Simulation cannot run while disconnected nodes exist.')
  }

  if (detectCycle(nodes, edges)) {
    errors.push('Simulation cannot run on cyclic workflows.')
  }

  return errors
}

export const handlers = [
  http.get('/api/automations', () => HttpResponse.json(automations)),
  http.post('/api/simulate', async ({ request }) => {
    let payload: {
      nodes?: Node<WorkflowNodeData>[]
      edges?: Edge[]
    }

    try {
      payload = (await request.json()) as {
        nodes?: Node<WorkflowNodeData>[]
        edges?: Edge[]
      }
    } catch {
      return HttpResponse.json<SimulationResult>(
        {
          errors: ['Simulation payload must be valid JSON.'],
          steps: [],
          success: false,
        },
        { status: 400 },
      )
    }

    const nodes = Array.isArray(payload.nodes) ? payload.nodes : []
    const edges = Array.isArray(payload.edges) ? payload.edges : []
    const errors = validateSimulationGraph(nodes, edges)

    if (errors.length > 0) {
      return HttpResponse.json<SimulationResult>(
        {
          errors,
          steps: [],
          success: false,
        },
        { status: 400 },
      )
    }

    const orderedNodes = getTopologicalOrder(nodes, edges)
    const steps: SimulationStep[] = []

    for (const [index, node] of orderedNodes.entries()) {
      await delay(300)

      steps.push({
        label: getNodeLabel(node),
        message: getStepMessage(node),
        nodeId: node.id,
        nodeType: node.data.nodeType,
        status: 'completed',
        timestamp: Date.now() + index * 300,
      })
    }

    return HttpResponse.json<SimulationResult>({
      errors: [],
      steps,
      success: true,
    })
  }),
]
