interface Props {
  score: number
  size?: number
  strokeWidth?: number
}

export default function ScoreRing({ score, size = 120, strokeWidth = 8 }: Props) {
  const r = (size - strokeWidth) / 2
  const circ = 2 * Math.PI * r
  const offset = circ - (score / 100) * circ
  const cx = size / 2
  const cy = size / 2

  const color =
    score >= 80 ? '#4ade80' : score >= 60 ? '#facc15' : score >= 40 ? '#f97316' : '#ef4444'

  return (
    <svg width={size} height={size} className="rotate-[-90deg]">
      <circle
        cx={cx}
        cy={cy}
        r={r}
        fill="none"
        stroke="#27272a"
        strokeWidth={strokeWidth}
      />
      <circle
        cx={cx}
        cy={cy}
        r={r}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeDasharray={circ}
        strokeDashoffset={offset}
        strokeLinecap="round"
        style={{ transition: 'stroke-dashoffset 0.6s ease' }}
      />
      {/* Score text — rotated back */}
      <text
        x={cx}
        y={cy}
        textAnchor="middle"
        dominantBaseline="middle"
        fill={color}
        fontSize={size / 4.5}
        fontWeight="700"
        style={{ transform: `rotate(90deg)`, transformOrigin: `${cx}px ${cy}px` }}
      >
        {score}
      </text>
    </svg>
  )
}
