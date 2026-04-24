import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

import { simulateWorkflow } from '../api'
import { useUiStore } from '../store/uiStore'
import { useWorkflowStore } from '../store/workflowStore'
import type {
  SimulationResult,
  SimulationStep,
  ValidationError,
} from '../types'
import { getTopologicalOrder } from '../utils/graphUtils'

const STEP_STAGGER_MS = 400

function wait(duration: number): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, duration)
  })
}

function dedupeErrors(errors: ValidationError[]): ValidationError[] {
  const seen = new Set<string>()

  return errors.filter((error) => {
    const key = `${error.nodeId ?? 'workflow'}:${error.severity}:${error.message}`

    if (seen.has(key)) {
      return false
    }

    seen.add(key)
    return true
  })
}

export type SimulationStatus = 'idle' | 'running' | 'complete' | 'error'

export function useSimulation() {
  const nodes = useWorkflowStore((state) => state.nodes)
  const edges = useWorkflowStore((state) => state.edges)
  const validationErrors = useWorkflowStore((state) => state.validationErrors)
  const validateWorkflow = useWorkflowStore((state) => state.validateWorkflow)
  const isSimulationOpen = useUiStore((state) => state.isSimulationOpen)
  const openSimulation = useUiStore((state) => state.openSimulation)

  const [status, setStatus] = useState<SimulationStatus>('idle')
  const [result, setResult] = useState<SimulationResult | null>(null)
  const [displayedSteps, setDisplayedSteps] = useState<SimulationStep[]>([])
  const [simulationErrors, setSimulationErrors] = useState<ValidationError[]>([])
  const runTokenRef = useRef(0)

  const createPreviewSteps = useCallback((): SimulationStep[] => {
    const orderedNodes = getTopologicalOrder(nodes, edges)
    const startedAt = Date.now()

    return orderedNodes.map((node, index) => ({
      label: node.data.label,
      message: 'Step is queued for execution.',
      nodeId: node.id,
      nodeType: node.data.nodeType,
      status: 'pending',
      timestamp: startedAt + index * STEP_STAGGER_MS,
    }))
  }, [edges, nodes])

  const animateSteps = useCallback(
    async (steps: SimulationStep[], token: number): Promise<void> => {
      if (steps.length === 0) {
        setDisplayedSteps([])
        return
      }

      setDisplayedSteps(
        steps.map((step, index) => ({
          ...step,
          status: index === 0 ? 'running' : 'pending',
          timestamp: index === 0 ? Date.now() : step.timestamp,
        })),
      )

      for (let index = 0; index < steps.length; index += 1) {
        if (token !== runTokenRef.current) {
          return
        }

        setDisplayedSteps((currentSteps) =>
          currentSteps.map((step, stepIndex) => {
            if (stepIndex < index) {
              return {
                ...step,
                status: 'completed',
              }
            }

            if (stepIndex === index) {
              return {
                ...step,
                status: 'running',
                timestamp: Date.now(),
              }
            }

            return {
              ...step,
              status: 'pending',
            }
          }),
        )

        await wait(STEP_STAGGER_MS)

        if (token !== runTokenRef.current) {
          return
        }

        setDisplayedSteps((currentSteps) =>
          currentSteps.map((step, stepIndex) =>
            stepIndex === index
              ? {
                  ...step,
                  status: 'completed',
                  timestamp: Date.now(),
                }
              : step,
          ),
        )
      }
    },
    [],
  )

  const clearSimulation = useCallback(() => {
    runTokenRef.current += 1
    setDisplayedSteps([])
    setResult(null)
    setSimulationErrors([])
    setStatus('idle')
  }, [])

  const runSimulation = useCallback(async (): Promise<void> => {
    const nextValidationErrors = validateWorkflow()
    const runToken = runTokenRef.current + 1
    const hasBlockingErrors = nextValidationErrors.some(
      (error) => error.severity === 'error',
    )

    runTokenRef.current = runToken
    openSimulation()
    setResult(null)
    setSimulationErrors([])
    setStatus('running')

    const previewSteps = hasBlockingErrors ? [] : createPreviewSteps()
    const animationPromise = animateSteps(previewSteps, runToken)

    try {
      const simulationResult = await simulateWorkflow(nodes, edges)

      if (runToken !== runTokenRef.current) {
        return
      }

      if (!simulationResult.success) {
        runTokenRef.current += 1
        setDisplayedSteps([])
        setResult(simulationResult)
        setSimulationErrors(
          simulationResult.errors.map((message) => ({
            message,
            severity: 'error',
          })),
        )
        setStatus('error')
        return
      }

      await animationPromise

      if (runToken !== runTokenRef.current) {
        return
      }

      setDisplayedSteps(simulationResult.steps)
      setResult(simulationResult)
      setStatus('complete')
    } catch (error) {
      if (runToken !== runTokenRef.current) {
        return
      }

      runTokenRef.current += 1
      setDisplayedSteps([])
      setResult(null)
      setSimulationErrors([
        {
          message:
            error instanceof Error
              ? error.message
              : 'Something went wrong while simulating the workflow.',
          severity: 'error',
        },
      ])
      setStatus('error')
    }
  }, [
    animateSteps,
    createPreviewSteps,
    edges,
    nodes,
    openSimulation,
    validateWorkflow,
  ])

  useEffect(() => {
    return () => {
      runTokenRef.current += 1
    }
  }, [])

  const errors = useMemo(
    () => dedupeErrors([...validationErrors, ...simulationErrors]),
    [simulationErrors, validationErrors],
  )

  return {
    clearSimulation,
    displayedSteps,
    errors,
    isSimulationOpen,
    result,
    runSimulation,
    status,
  }
}
