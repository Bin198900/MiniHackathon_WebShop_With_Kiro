export function BatteryBar({ value }: { value: number }) {
  const pct = Math.max(0, Math.min(100, value))
  const color =
    pct >= 70 ? 'var(--color-primary)' : pct >= 40 ? 'var(--color-secondary)' : 'var(--color-highlight)'

  return (
    <div className="battery-bar" title={`Pin: ${pct}%`}>
      <div className="battery-track">
        <div
          className="battery-fill"
          style={{ width: `${pct}%`, background: color }}
        />
      </div>
      <span className="battery-label">{pct}%</span>
    </div>
  )
}
