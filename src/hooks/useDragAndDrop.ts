import { type DragEvent } from 'react'
import { useReactFlow } from '@xyflow/react'

import type { NodeType } from '../types'

export const WORKFLOW_NODE_MIME_TYPE = 'application/hr-workflow-node'

export function useDragAndDrop(
  addNode: (type: NodeType, position: { x: number; y: number }) => void,
) {
  const reactFlow = useReactFlow()

  const onDragOver = (event: DragEvent<HTMLDivElement>): void => {
    event.preventDefault()
    event.dataTransfer.dropEffect = 'move'
  }

  const onDrop = (event: DragEvent<HTMLDivElement>): void => {
    event.preventDefault()

    const rawNodeType =
      event.dataTransfer.getData(WORKFLOW_NODE_MIME_TYPE) ||
      event.dataTransfer.getData('text/plain')

    if (!rawNodeType) {
      return
    }

    const position = reactFlow.screenToFlowPosition({
      x: event.clientX,
      y: event.clientY,
    })

    addNode(rawNodeType as NodeType, position)
  }

  return {
    onDragOver,
    onDrop,
  }
}
