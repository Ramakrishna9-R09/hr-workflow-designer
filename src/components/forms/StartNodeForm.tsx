import type { Node } from '@xyflow/react'
import { Controller } from 'react-hook-form'
import { z } from 'zod'

import { useNodeForm } from '../../hooks/useNodeForm'
import { useWorkflowStore } from '../../store/workflowStore'
import type { StartNodeData } from '../../types'
import { KeyValueEditor } from './KeyValueEditor'

const startNodeSchema = z.object({
  label: z.string(),
  metadata: z.array(
    z.object({
      key: z.string(),
      value: z.string(),
    }),
  ),
  nodeType: z.literal('start'),
  title: z.string().min(1, 'Title is required.'),
})

const inputClassName =
  'mt-2 w-full rounded-xl border border-gray-700 bg-gray-950 px-3 py-2 text-sm text-white outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20'

export function StartNodeForm({
  node,
}: {
  node: Node<StartNodeData>
}): JSX.Element {
  const updateNodeData = useWorkflowStore((state) => state.updateNodeData)
  const { autoSave, form, saveChanges, withAutoSave } = useNodeForm({
    onSave: async (values) => updateNodeData(node.id, values),
    schema: startNodeSchema,
    values: node.data,
  })

  const titleField = withAutoSave(form.register('title'))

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
          placeholder="Workflow Trigger"
          type="text"
        />
        {form.formState.errors.title ? (
          <p className="mt-2 text-xs text-red-400">
            {form.formState.errors.title.message}
          </p>
        ) : null}
      </div>

      <Controller
        control={form.control}
        name="metadata"
        render={({ field }) => (
          <KeyValueEditor
            key={`${node.id}-${field.value.length}`}
            label="Metadata"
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
