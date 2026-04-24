export type NodeType = 'start' | 'task' | 'approval' | 'automated' | 'end'

export interface KeyValuePair {
  key: string
  value: string
}

export interface BaseNodeData extends Record<string, unknown> {
  nodeType: NodeType
  label: string
}

export interface StartNodeData extends BaseNodeData {
  nodeType: 'start'
  title: string
  metadata: KeyValuePair[]
}

export interface TaskNodeData extends BaseNodeData {
  nodeType: 'task'
  title: string
  description: string
  assignee: string
  dueDate: string
  customFields: KeyValuePair[]
}

export interface ApprovalNodeData extends BaseNodeData {
  nodeType: 'approval'
  title: string
  approverRole: 'Manager' | 'HRBP' | 'Director'
  autoApproveThreshold: number
}

export interface AutomatedStepNodeData extends BaseNodeData {
  nodeType: 'automated'
  title: string
  actionId: string
  actionParams: Record<string, string>
}

export interface EndNodeData extends BaseNodeData {
  nodeType: 'end'
  endMessage: string
  summaryFlag: boolean
}

export type WorkflowNodeData =
  | StartNodeData
  | TaskNodeData
  | ApprovalNodeData
  | AutomatedStepNodeData
  | EndNodeData

export interface AutomationAction {
  id: string
  label: string
  params: string[]
}

export interface SimulationStep {
  nodeId: string
  nodeType: NodeType
  label: string
  status: 'pending' | 'running' | 'completed' | 'error'
  message: string
  timestamp: number
}

export interface SimulationResult {
  success: boolean
  steps: SimulationStep[]
  errors: string[]
}

export interface ValidationError {
  nodeId?: string
  message: string
  severity: 'error' | 'warning'
}
