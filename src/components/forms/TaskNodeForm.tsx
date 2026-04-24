import type { Node } from '@xyflow/react'
import { Controller } from 'react-hook-form'
import { z } from 'zod'

import { useNodeForm } from '../../hooks/useNodeForm'
import { useWorkflowStore } from '../../store/workflowStore'
import type { TaskNodeData } from '../../types'
import { KeyValueEditor } from './KeyValueEditor'

const taskNodeSchema = z.object({
  assignee: z.string(),
  customFields: z.array(
    z.object({
      key: z.string(),
      value: z.string(),
    }),
  ),
  description: z.string(),
  dueDate: z.string(),
  label: z.string(),
  nodeType: z.literal('task'),
  title: z.string().min(1, 'Title is required.'),
})

const inputClassName =
  'mt-2 w-full rounded-xl border border-gray-700 bg-gray-950 px-3 py-2 text-sm text-white outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20'

export function TaskNodeForm({
  node,
}: {
  node: Node<TaskNodeData>
}): JSX.Element {
  const updateNodeData = useWorkflowStore((state) => state.updateNodeData)
  const { autoSave, form, saveChanges, withAutoSave } = useNodeForm({
    onSave: async (values) => updateNodeData(node.id, values),
    schema: taskNodeSchema,
    values: node.data,
  })

  const titleField = withAutoSave(form.register('title'))
  const assigneeField = withAutoSave(form.register('assignee'))
  const dueDateField = withAutoSave(form.register('dueDate'))
  const descriptionField = withAutoSave(form.register('description'))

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
          placeholder="Collect employee details"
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
          Description
        </label>
        <textarea
          {...descriptionField}
          className={`${inputClassName} min-h-[110px] resize-none`}
          placeholder="Describe the work expected from the assignee."
        />
      </div>

      <div>
        <label className="text-xs font-semibold uppercase tracking-[0.2em] text-gray-400">
          Assignee
        </label>
        <input
          {...assigneeField}
          className={inputClassName}
          placeholder="HR Operations"
          type="text"
        />
      </div>

      <div>
        <label className="text-xs font-semibold uppercase tracking-[0.2em] text-gray-400">
          Due Date
        </label>
        <input {...dueDateField} className={inputClassName} type="date" />
      </div>

      <Controller
        control={form.control}
        name="customFields"
        render={({ field }) => (
          <KeyValueEditor
            key={`${node.id}-${field.value.length}`}
            label="Custom Fields"
            onBlur={() => {
              void autoSave()
            }}
            onChange={field.onChange}
            value={field.value}
          />
        )}
      />

      <button
        className="w-full rounded-xl bg-indigo-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-400"
        type="submit"
      >
        Save Changes
      </button>
    </form>
  )
}
