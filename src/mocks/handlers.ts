import { delay, http, HttpResponse } from 'msw'

import {
  automationActions,
  buildSimulationResult,
  normalizeSimulationPayload,
} from '../lib/workflowRuntime'
import type { SimulationResult } from '../types'

export const handlers = [
  http.get('/api/automations', async () => {
    await delay(200)

    return HttpResponse.json(automationActions)
  }),
  http.post('/api/simulate', async ({ request }) => {
    let payload: unknown

    try {
      payload = await request.json()
    } catch {
      return HttpResponse.json<SimulationResult>(
        {
          errors: ['Simulation payload must be valid JSON.'],
          steps: [],
          success: false,
        },
        { status: 400 },
      )
    }

    const { edges, nodes } = normalizeSimulationPayload(payload)
    const result = buildSimulationResult(nodes, edges)

    await delay(300)

    return HttpResponse.json<SimulationResult>(result, {
      status: result.success ? 200 : 400,
    })
  }),
]
