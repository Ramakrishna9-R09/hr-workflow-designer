import type { Node } from '@xyflow/react'
import { Controller } from 'react-hook-form'
import { z } from 'zod'

import { useNodeForm } from '../../hooks/useNodeForm'
import { useWorkflowStore } from '../../store/workflowStore'
import type { EndNodeData } from '../../types'

const endNodeSchema = z.object({
  endMessage: z.string().min(1, 'End message is required.'),
  label: z.string(),
  nodeType: z.literal('end'),
  summaryFlag: z.boolean(),
})

const inputClassName =
  'mt-2 w-full rounded-xl border border-gray-700 bg-gray-950 px-3 py-2 text-sm text-white outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20'

export function EndNodeForm({
  node,
}: {
  node: Node<EndNodeData>
}): JSX.Element {
  const updateNodeData = useWorkflowStore((state) => state.updateNodeData)
  const { autoSave, form, saveChanges, withAutoSave } = useNodeForm({
    onSave: async (values) => updateNodeData(node.id, values),
    schema: endNodeSchema,
    values: node.data,
  })

  const endMessageField = withAutoSave(form.register('endMessage'))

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
          End Message
        </label>
        <textarea
          {...endMessageField}
          className={`${inputClassName} min-h-[120px] resize-none`}
          placeholder="Employee onboarding is complete."
        />
        {form.formState.errors.endMessage ? (
          <p className="mt-2 text-xs text-red-400">
            {form.formState.errors.endMessage.message}
          </p>
        ) : null}
      </div>

      <Controller
        control={form.control}
        name="summaryFlag"
        render={({ field }) => (
          <div className="rounded-2xl border border-gray-800 bg-gray-950 px-4 py-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-white">Summary Flag</p>
                <p className="mt-1 text-sm text-gray-400">
                  Include a completion summary in the final execution step.
                </p>
              </div>

              <button
                aria-checked={field.value}
                className={`relative inline-flex h-7 w-14 items-center rounded-full transition ${
                  field.value ? 'bg-indigo-500' : 'bg-gray-700'
                }`}
                onClick={() => {
                  field.onChange(!field.value)
                  void autoSave()
                }}
                role="switch"
                type="button"
              >
                <span
                  className={`inline-block h-5 w-5 transform rounded-full bg-white transition ${
                    field.value ? 'translate-x-8' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          </div>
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
