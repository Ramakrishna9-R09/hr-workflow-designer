import type { ChangeEvent } from 'react'
import { useRef } from 'react'
import type { LucideIcon } from 'lucide-react'
import {
  CheckCircle,
  ClipboardList,
  Download,
  Flag,
  Play,
  Upload,
  Zap,
} from 'lucide-react'

import { WORKFLOW_NODE_MIME_TYPE } from '../../hooks/useDragAndDrop'
import { useWorkflowStore } from '../../store/workflowStore'
import type { NodeType } from '../../types'
import { downloadWorkflowJson } from '../../utils/workflowSerializer'

interface PaletteItem {
  color: string
  description: string
  icon: LucideIcon
  nodeType: NodeType
  title: string
}

const paletteItems: PaletteItem[] = [
  {
    color: 'bg-emerald-500/15 text-emerald-200 ring-emerald-500/30',
    description: 'Kick off a workflow from a trigger or manual launch.',
    icon: Play,
    nodeType: 'start',
    title: 'Start',
  },
  {
    color: 'bg-blue-500/15 text-blue-200 ring-blue-500/30',
    description: 'Assign work, capture details, and define SLAs.',
    icon: ClipboardList,
    nodeType: 'task',
    title: 'Task',
  },
  {
    color: 'bg-amber-500/15 text-amber-100 ring-amber-500/30',
    description: 'Route approvals to a role with threshold controls.',
    icon: CheckCircle,
    nodeType: 'approval',
    title: 'Approval',
  },
  {
    color: 'bg-purple-500/15 text-purple-200 ring-purple-500/30',
    description: 'Call automation actions such as email or HRIS updates.',
    icon: Zap,
    nodeType: 'automated',
    title: 'Automated Step',
  },
  {
    color: 'bg-red-500/15 text-red-200 ring-red-500/30',
    description: 'Complete the workflow and publish an end-state summary.',
    icon: Flag,
    nodeType: 'end',
    title: 'End',
  },
]

export function NodePalette(): JSX.Element {
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const workflowName = useWorkflowStore((state) => state.workflowName)
  const setWorkflowName = useWorkflowStore((state) => state.setWorkflowName)
  const exportWorkflow = useWorkflowStore((state) => state.exportWorkflow)
  const importWorkflow = useWorkflowStore((state) => state.importWorkflow)

  const handleExport = (): void => {
    downloadWorkflowJson(workflowName, exportWorkflow())
  }

  const handleImport = async (
    event: ChangeEvent<HTMLInputElement>,
  ): Promise<void> => {
    const file = event.target.files?.[0]

    if (!file) {
      return
    }

    try {
      importWorkflow(await file.text())
    } catch (error) {
      window.alert(
        error instanceof Error ? error.message : 'Failed to import workflow.',
      )
    } finally {
      event.target.value = ''
    }
  }

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-gray-800 px-5 py-5">
        <label className="block text-xs font-semibold uppercase tracking-[0.24em] text-gray-400">
          Workflow Name
        </label>
        <input
          className="mt-3 w-full rounded-2xl border border-gray-800 bg-gray-950 px-4 py-3 text-sm text-white outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
          onChange={(event) => setWorkflowName(event.target.value)}
          placeholder="Employee Onboarding Workflow"
          type="text"
          value={workflowName}
        />

        <div className="mt-4 grid grid-cols-2 gap-3">
          <button
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-700 bg-gray-950 px-3 py-2 text-sm font-medium text-gray-200 transition hover:border-indigo-400 hover:text-white"
            onClick={handleExport}
            type="button"
          >
            <Download className="h-4 w-4" />
            Export JSON
          </button>

          <button
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-700 bg-gray-950 px-3 py-2 text-sm font-medium text-gray-200 transition hover:border-indigo-400 hover:text-white"
            onClick={() => fileInputRef.current?.click()}
            type="button"
          >
            <Upload className="h-4 w-4" />
            Import JSON
          </button>
        </div>

        <input
          accept=".json,application/json"
          className="hidden"
          onChange={(event) => {
            void handleImport(event)
          }}
          ref={fileInputRef}
          type="file"
        />
      </div>

      <div className="flex-1 overflow-y-auto px-5 py-5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-[0.24em] text-gray-400">
            Node Types
          </h2>
          <span className="rounded-full border border-gray-800 bg-gray-950 px-3 py-1 text-xs text-gray-500">
            Drag to canvas
          </span>
        </div>

        <div className="mt-4 space-y-3">
          {paletteItems.map((item) => {
            const Icon = item.icon

            return (
              <div
                className="group cursor-grab rounded-2xl border border-gray-800 bg-gray-950/80 p-4 transition hover:border-gray-700 hover:bg-gray-950 active:cursor-grabbing"
                draggable
                key={item.nodeType}
                onDragStart={(event) => {
                  event.dataTransfer.setData(
                    WORKFLOW_NODE_MIME_TYPE,
                    item.nodeType,
                  )
                  event.dataTransfer.setData('text/plain', item.nodeType)
                  event.dataTransfer.effectAllowed = 'move'
                }}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-2xl ring-1 ${item.color}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-white">
                      {item.title}
                    </div>
                    <p className="mt-1 text-sm leading-6 text-gray-400">
                      {item.description}
                    </p>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
