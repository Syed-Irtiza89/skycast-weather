import { Wind } from 'lucide-react'
import type { AirQuality } from '../api'
import { getAqiInfo } from '../weatherCodes'

type AirQualityCardProps = {
  air: AirQuality | null
}

export function AirQualityCard({ air }: AirQualityCardProps) {
  if (!air) {
    return (
      <section className="glass flex h-full min-h-48 flex-col justify-center p-6">
        <h3 className="text-sm font-semibold tracking-[0.18em] text-white/70 uppercase">Air quality</h3>
        <p className="mt-4 text-white/70">Air quality is unavailable for this location.</p>
      </section>
    )
  }

  const info = getAqiInfo(air.usAqi)
  const marker = Math.min(100, (air.usAqi / 300) * 100)

  return (
    <section className="glass flex h-full flex-col p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold tracking-[0.18em] text-white/70 uppercase">Air quality</h3>
          <p className="mt-2 text-5xl font-light tracking-tight text-white">{Math.round(air.usAqi)}</p>
          <p className="mt-1 text-sm text-white/60">US AQI</p>
        </div>
        <span className={`rounded-full px-3 py-1 text-xs font-semibold text-slate-900 ${info.tone}`}>
          {info.label}
        </span>
      </div>
      <p className="mt-3 text-sm text-white/75">{info.detail}</p>

      <div className="relative mt-6 h-2 rounded-full bg-gradient-to-r from-emerald-400 via-amber-300 to-fuchsia-700">
        <span
          className="absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-white shadow"
          style={{ left: `${marker}%` }}
        />
      </div>

      <div className="mt-6 grid grid-cols-3 gap-3 text-center">
        <Stat label="PM2.5" value={`${air.pm25.toFixed(1)}`} unit="µg/m³" />
        <Stat label="PM10" value={`${air.pm10.toFixed(1)}`} unit="µg/m³" />
        <Stat label="EAQI" value={`${Math.round(air.europeanAqi)}`} unit="index" icon />
      </div>
    </section>
  )
}

function Stat({
  label,
  value,
  unit,
  icon = false,
}: {
  label: string
  value: string
  unit: string
  icon?: boolean
}) {
  return (
    <div className="rounded-2xl border border-white/12 bg-white/8 px-2 py-3">
      <p className="flex items-center justify-center gap-1 text-[0.65rem] tracking-wide text-white/55 uppercase">
        {icon && <Wind className="size-3" />}
        {label}
      </p>
      <p className="mt-1 text-lg font-medium text-white">{value}</p>
      <p className="text-[0.65rem] text-white/50">{unit}</p>
    </div>
  )
}
