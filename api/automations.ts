import { automationActions } from '../src/lib/workflowRuntime'

export async function GET(): Promise<Response> {
  try {
    return Response.json(automationActions)
  } catch (error) {
    console.error('[api/automations] failed to return automation actions', error)

    return Response.json(
      {
        error: 'Unable to load automation actions.',
      },
      { status: 500 },
    )
  }
}
