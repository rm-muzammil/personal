interface Props {
  value: boolean
  onChange: (v: boolean) => void
  label?: string
  pts?: string
}

export default function Toggle({ value, onChange, label, pts }: Props) {
  return (
    <button
      type="button"
      onClick={() => onChange(!value)}
      className={`flex items-center justify-between w-full px-4 py-3 rounded-xl border text-sm font-medium transition-all ${
        value
          ? 'bg-green-500/10 border-green-500/40 text-green-400'
          : 'bg-zinc-900 border-zinc-700 text-zinc-400 hover:border-zinc-600'
      }`}
    >
      <span>{label}</span>
      <div className="flex items-center gap-2">
        {pts && <span className="text-xs text-zinc-500">{pts}</span>}
        <div
          className={`w-10 h-5 rounded-full transition-colors relative ${
            value ? 'bg-green-500' : 'bg-zinc-700'
          }`}
        >
          <div
            className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${
              value ? 'translate-x-5' : 'translate-x-0.5'
            }`}
          />
        </div>
      </div>
    </button>
  )
}
