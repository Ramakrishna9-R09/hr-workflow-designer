import { AlertTriangle, Info } from 'lucide-react'

import type { ValidationError } from '../../types'

export function ValidationErrors({
  errors,
}: {
  errors: ValidationError[]
}): JSX.Element {
  if (errors.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-gray-700 bg-gray-950/60 px-4 py-6 text-sm text-gray-500">
        No validation issues detected.
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {errors.map((error, index) => {
        const isError = error.severity === 'error'
        const Icon = isError ? AlertTriangle : Info

        return (
          <div
            className={`rounded-2xl border px-4 py-3 ${
              isError
                ? 'border-red-500/25 bg-red-500/10 text-red-100'
                : 'border-amber-500/25 bg-amber-500/10 text-amber-100'
            }`}
            key={`${error.message}-${error.nodeId ?? index}`}
          >
            <div className="flex items-start gap-3">
              <Icon className="mt-0.5 h-4 w-4 shrink-0" />
              <div>
                <p className="text-sm font-medium">{error.message}</p>
                {error.nodeId ? (
                  <p className="mt-1 text-xs opacity-80">Node: {error.nodeId}</p>
                ) : null}
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
