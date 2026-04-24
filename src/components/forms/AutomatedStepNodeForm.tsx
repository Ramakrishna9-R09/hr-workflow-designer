import type { Node } from '@xyflow/react'
import { LoaderCircle } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { z } from 'zod'

import { getAutomations } from '../../api'
import { useNodeForm } from '../../hooks/useNodeForm'
import { useWorkflowStore } from '../../store/workflowStore'
import type { AutomationAction, AutomatedStepNodeData } from '../../types'
import { DynamicParamFields } from './DynamicParamFields'

const automatedStepNodeSchema = z.object({
  actionId: z.string().min(1, 'Choose an automation action.'),
  actionParams: z.record(z.string(), z.string()),
  label: z.string(),
  nodeType: z.literal('automated'),
  title: z.string().min(1, 'Title is required.'),
})

const inputClassName =
  'mt-2 w-full rounded-xl border border-gray-700 bg-gray-950 px-3 py-2 text-sm text-white outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20'

function buildActionParams(
  params: string[],
  currentParams: Record<string, string>,
): Record<string, string> {
  return Object.fromEntries(
    params.map((param) => [param, currentParams[param] ?? '']),
  )
}

export function AutomatedStepNodeForm({
  node,
}: {
  node: Node<AutomatedStepNodeData>
}): JSX.Element {
  const updateNodeData = useWorkflowStore((state) => state.updateNodeData)
  const { autoSave, form, saveChanges, withAutoSave } = useNodeForm({
    onSave: async (values) => updateNodeData(node.id, values),
    schema: automatedStepNodeSchema,
    values: node.data,
  })

  const [actions, setActions] = useState<AutomationAction[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const selectedActionId = form.watch('actionId')
  const selectedAction = useMemo(
    () => actions.find((action) => action.id === selectedActionId) ?? null,
    [actions, selectedActionId],
  )

  useEffect(() => {
    const loadActions = async (): Promise<void> => {
      setIsLoading(true)
      setLoadError(null)

      try {
        const nextActions = await getAutomations()
        setActions(nextActions)
      } catch (error) {
        setLoadError(
          error instanceof Error ? error.message : 'Failed to load automations.',
        )
      } finally {
        setIsLoading(false)
      }
    }

    void loadActions()
  }, [])

  useEffect(() => {
    if (!selectedAction) {
      return
    }

    const currentParams = form.getValues('actionParams')
    const nextParams = buildActionParams(selectedAction.params, currentParams)

    if (JSON.stringify(currentParams) !== JSON.stringify(nextParams)) {
      form.setValue('actionParams', nextParams)
    }
  }, [form, selectedAction])

  const titleField = withAutoSave(form.register('title'))
  const actionField = form.register('actionId')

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
          placeholder="Notify IT systems"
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
          Automation Action
        </label>
        <div className="relative">
          <select
            {...actionField}
            className={inputClassName}
            onBlur={async (event) => {
              actionField.onBlur(event)
              await autoSave()
            }}
            onChange={(event) => {
              actionField.onChange(event)

              const nextAction =
                actions.find((action) => action.id === event.target.value) ?? null
              form.setValue(
                'actionParams',
                buildActionParams(nextAction?.params ?? [], form.getValues('actionParams')),
                {
                  shouldDirty: true,
                },
              )
              void autoSave()
            }}
          >
            <option value="">Select an action</option>
            {actions.map((action) => (
              <option key={action.id} value={action.id}>
                {action.label}
              </option>
            ))}
          </select>

          {isLoading ? (
            <LoaderCircle className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-gray-500" />
          ) : null}
        </div>
        {form.formState.errors.actionId ? (
          <p className="mt-2 text-xs text-red-400">
            {form.formState.errors.actionId.message}
          </p>
        ) : null}
        {loadError ? <p className="mt-2 text-xs text-red-400">{loadError}</p> : null}
      </div>

      <div>
        <label className="text-xs font-semibold uppercase tracking-[0.2em] text-gray-400">
          Action Parameters
        </label>
        <div className="mt-3">
          <DynamicParamFields
            onBlur={() => {
              void autoSave()
            }}
            onChange={(value) => {
              form.setValue('actionParams', value, {
                shouldDirty: true,
              })
            }}
            params={selectedAction?.params ?? []}
            value={form.watch('actionParams')}
          />
        </div>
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
