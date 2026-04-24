import type { AutomationAction } from '../types'

export async function getAutomations(): Promise<AutomationAction[]> {
  const response = await fetch('/api/automations')

  if (!response.ok) {
    throw new Error('Unable to load automation actions.')
  }

  return (await response.json()) as AutomationAction[]
}
