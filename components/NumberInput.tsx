interface Props {
  value: number
  onChange: (v: number) => void
  label?: string
  pts?: string
  unit?: string
  placeholder?: string
  min?: number
  max?: number
  step?: number
}

export default function NumberInput({ value, onChange, label, pts, unit, placeholder, min = 0, max, step = 1 }: Props) {
  return (
    <div className="flex items-center justify-between bg-zinc-900 border border-zinc-700 rounded-xl px-4 py-3">
      <div>
        <div className="text-sm font-medium text-zinc-300">{label}</div>
        {pts && <div className="text-xs text-zinc-500 mt-0.5">{pts}</div>}
      </div>
      <div className="flex items-center gap-2">
        <input
          type="number"
          value={value || ''}
          placeholder={placeholder ?? '0'}
          min={min}
          max={max}
          step={step}
          onChange={e => onChange(Number(e.target.value))}
          className="w-20 text-right bg-zinc-800 border border-zinc-600 rounded-lg px-2 py-1.5 text-sm text-zinc-100 focus:outline-none focus:border-green-500"
        />
        {unit && <span className="text-zinc-500 text-sm">{unit}</span>}
      </div>
    </div>
  )
}
