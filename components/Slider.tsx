interface Props {
  value: number
  onChange: (v: number) => void
  min?: number
  max?: number
  step?: number
  label?: string
  pts?: string
  display?: string
}

export default function Slider({ value, onChange, min = 1, max = 5, step = 1, label, pts, display }: Props) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-sm">
        <span className="text-zinc-300 font-medium">{label}</span>
        <div className="flex items-center gap-2">
          {pts && <span className="text-xs text-zinc-500">{pts}</span>}
          <span className="text-green-400 font-bold text-base w-12 text-right">
            {display ?? value}
          </span>
        </div>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={e => onChange(Number(e.target.value))}
        className="w-full"
      />
      <div className="flex justify-between text-xs text-zinc-600">
        <span>{min}</span>
        <span>{max}</span>
      </div>
    </div>
  )
}
