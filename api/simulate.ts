import {
  buildSimulationResult,
  normalizeSimulationPayload,
} from '../src/lib/workflowRuntime'

export async function POST(request: Request): Promise<Response> {
  try {
    const payload = await request.json()
    const { edges, nodes } = normalizeSimulationPayload(payload)
    const result = buildSimulationResult(nodes, edges)

    return Response.json(result, {
      status: result.success ? 200 : 400,
    })
  } catch (error) {
    console.error('[api/simulate] failed to process simulation request', error)

    return Response.json(
      {
        errors: ['Simulation payload must be valid JSON.'],
        steps: [],
        success: false,
      },
      { status: 400 },
    )
  }
}
