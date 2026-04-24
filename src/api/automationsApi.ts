import type { AutomationAction } from '../types'
import { automationActions } from '../lib/workflowRuntime'

export async function getAutomations(): Promise<AutomationAction[]> {
  try {
    const response = await fetch('/api/automations')

    if (response.ok) {
      return (await response.json()) as AutomationAction[]
    }

    console.warn(
      '[api/automations] Falling back to bundled automation actions.',
      response.status,
    )
  } catch (error) {
    console.warn(
      '[api/automations] Failed to reach deployment API. Using bundled automation actions instead.',
      error,
    )
  }

  return structuredClone(automationActions)
}
