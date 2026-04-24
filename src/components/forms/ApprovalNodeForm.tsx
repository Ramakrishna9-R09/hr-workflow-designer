import type { Node } from '@xyflow/react'
import { z } from 'zod'

import { useNodeForm } from '../../hooks/useNodeForm'
import { useWorkflowStore } from '../../store/workflowStore'
import type { ApprovalNodeData } from '../../types'

const approvalNodeSchema = z.object({
  approverRole: z.enum(['Manager', 'HRBP', 'Director']),
  autoApproveThreshold: z
    .number()
    .min(0, 'Threshold must be between 0 and 100.')
    .max(100, 'Threshold must be between 0 and 100.'),
  label: z.string(),
  nodeType: z.literal('approval'),
  title: z.string().min(1, 'Title is required.'),
})

const inputClassName =
  'mt-2 w-full rounded-xl border border-gray-700 bg-gray-950 px-3 py-2 text-sm text-white outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20'

export function ApprovalNodeForm({
  node,
}: {
  node: Node<ApprovalNodeData>
}): JSX.Element {
  const updateNodeData = useWorkflowStore((state) => state.updateNodeData)
  const { form, saveChanges, withAutoSave } = useNodeForm({
    onSave: async (values) => updateNodeData(node.id, values),
    schema: approvalNodeSchema,
    values: node.data,
  })

  const titleField = withAutoSave(form.register('title'))
  const approverRoleField = withAutoSave(form.register('approverRole'))
  const thresholdField = withAutoSave(
    form.register('autoApproveThreshold', {
      valueAsNumber: true,
    }),
  )

  return (
    <form
      className="space-y-5"
      onSubmit={(event) => {
        event.preventDefault()
        void saveChanges()
      }}
    >
      <div>
        <label className="text-xs font-semibold uppercase tracking-[0.2em] text-gray-400">
          Title
        </label>
        <input
          {...titleField}
          className={inputClassName}
          placeholder="Manager sign-off"
          type="text"
        />
        {form.formState.errors.title ? (
          <p className="mt-2 text-xs text-red-400">
            {form.formState.errors.title.message}
          </p>
        ) : null}
      </div>

      <div>
        <label className="text-xs font-semibold uppercase tracking-[0.2em] text-gray-400">
          Approver Role
        </label>
        <select {...approverRoleField} className={inputClassName}>
          <option value="Manager">Manager</option>
          <option value="HRBP">HRBP</option>
          <option value="Director">Director</option>
        </select>
      </div>

      <div>
        <label className="text-xs font-semibold uppercase tracking-[0.2em] text-gray-400">
          Auto-Approve Threshold
        </label>
        <input
          {...thresholdField}
          className={inputClassName}
          max={100}
          min={0}
          type="number"
        />
        {form.formState.errors.autoApproveThreshold ? (
          <p className="mt-2 text-xs text-red-400">
            {form.formState.errors.autoApproveThreshold.message}
          </p>
        ) : null}
      </div>

      <button
        className="w-full rounded-xl bg-indigo-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-400"
        type="submit"
      >
        Save Changes
      </button>
    </form>
  )
}
