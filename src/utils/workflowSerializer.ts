import type { Edge, Node } from '@xyflow/react'

import type { WorkflowNodeData } from '../types'

export interface WorkflowFile {
  version: 1
  workflowName: string
  nodes: Node<WorkflowNodeData>[]
  edges: Edge[]
  exportedAt: string
}

function sanitizeFileName(value: string): string {
  const normalized = value.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-')
  return normalized || 'workflow'
}

export function serializeWorkflow(
  workflowName: string,
  nodes: Node<WorkflowNodeData>[],
  edges: Edge[],
): string {
  const payload: WorkflowFile = {
    version: 1,
    workflowName,
    nodes,
    edges,
    exportedAt: new Date().toISOString(),
  }

  return JSON.stringify(payload, null, 2)
}

export function deserializeWorkflow(json: string): WorkflowFile {
  let parsed: unknown

  try {
    parsed = JSON.parse(json)
  } catch {
    throw new Error('The selected file is not valid JSON.')
  }

  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Workflow data must be a JSON object.')
  }

  const workflow = parsed as Partial<WorkflowFile>

  if (!Array.isArray(workflow.nodes) || !Array.isArray(workflow.edges)) {
    throw new Error('Workflow JSON must include nodes and edges arrays.')
  }

  return {
    version: 1,
    workflowName:
      typeof workflow.workflowName === 'string' && workflow.workflowName.trim()
        ? workflow.workflowName
        : 'Imported Workflow',
    nodes: workflow.nodes,
    edges: workflow.edges,
    exportedAt:
      typeof workflow.exportedAt === 'string'
        ? workflow.exportedAt
        : new Date().toISOString(),
  }
}

export function downloadWorkflowJson(
  workflowName: string,
  json: string,
): void {
  const blob = new Blob([json], { type: 'application/json;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')

  anchor.href = url
  anchor.download = `${sanitizeFileName(workflowName)}.json`
  anchor.click()

  window.setTimeout(() => URL.revokeObjectURL(url), 0)
}
