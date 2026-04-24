import { Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'

import type { KeyValuePair } from '../../types'

interface KeyValueEditorProps {
  label: string
  onBlur?: () => void
  onChange: (value: KeyValuePair[]) => void
  value: KeyValuePair[]
}

export function KeyValueEditor({
  label,
  onBlur,
  onChange,
  value,
}: KeyValueEditorProps): JSX.Element {
  const [rowIds] = useState<string[]>(() =>
    value.map(() => crypto.randomUUID()),
  )

  const updatePair = (
    index: number,
    field: keyof KeyValuePair,
    nextValue: string,
  ): void => {
    onChange(
      value.map((pair, pairIndex) =>
        pairIndex === index
          ? {
              ...pair,
              [field]: nextValue,
            }
          : pair,
      ),
    )
  }

  const removePair = (index: number): void => {
    onChange(value.filter((_, pairIndex) => pairIndex !== index))
    onBlur?.()
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <label className="text-xs font-semibold uppercase tracking-[0.2em] text-gray-400">
          {label}
        </label>
        <button
          className="inline-flex items-center gap-1 rounded-lg border border-gray-700 bg-gray-950 px-2.5 py-1.5 text-xs font-medium text-gray-200 transition hover:border-indigo-400 hover:text-white"
          onClick={() => {
            onChange([
              ...value,
              {
                key: '',
                value: '',
              },
            ])
          }}
          type="button"
        >
          <Plus className="h-3.5 w-3.5" />
          Add
        </button>
      </div>

      <div className="mt-3 space-y-2">
        {value.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-700 bg-gray-950/60 px-4 py-6 text-center text-sm text-gray-500">
            No key-value pairs yet.
          </div>
        ) : null}

        {value.map((pair, index) => (
          <div
            className="grid grid-cols-[1fr_1fr_auto] gap-2"
            key={rowIds[index] ?? `row-${index}`}
          >
            <input
              className="rounded-xl border border-gray-700 bg-gray-950 px-3 py-2 text-sm text-white outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
              onBlur={onBlur}
              onChange={(event) => updatePair(index, 'key', event.target.value)}
              placeholder="Key"
              type="text"
              value={pair.key}
            />
            <input
              className="rounded-xl border border-gray-700 bg-gray-950 px-3 py-2 text-sm text-white outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
              onBlur={onBlur}
              onChange={(event) =>
                updatePair(index, 'value', event.target.value)
              }
              placeholder="Value"
              type="text"
              value={pair.value}
            />
            <button
              aria-label="Remove entry"
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-gray-700 bg-gray-950 text-gray-400 transition hover:border-red-500/40 hover:text-red-300"
              onClick={() => removePair(index)}
              type="button"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
