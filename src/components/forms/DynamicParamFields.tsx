interface DynamicParamFieldsProps {
  onBlur?: () => void
  onChange: (value: Record<string, string>) => void
  params: string[]
  value: Record<string, string>
}

function formatParamLabel(param: string): string {
  return param
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/[_-]/g, ' ')
    .replace(/^\w/, (character) => character.toUpperCase())
}

export function DynamicParamFields({
  onBlur,
  onChange,
  params,
  value,
}: DynamicParamFieldsProps): JSX.Element {
  if (params.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-gray-700 bg-gray-950/60 px-4 py-6 text-center text-sm text-gray-500">
        Select an automation action to configure its parameters.
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {params.map((param) => (
        <div key={param}>
          <label className="text-xs font-semibold uppercase tracking-[0.2em] text-gray-400">
            {formatParamLabel(param)}
          </label>
          <input
            className="mt-2 w-full rounded-xl border border-gray-700 bg-gray-950 px-3 py-2 text-sm text-white outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
            onBlur={onBlur}
            onChange={(event) =>
              onChange({
                ...value,
                [param]: event.target.value,
              })
            }
            placeholder={`Enter ${formatParamLabel(param).toLowerCase()}`}
            type="text"
            value={value[param] ?? ''}
          />
        </div>
      ))}
    </div>
  )
}
