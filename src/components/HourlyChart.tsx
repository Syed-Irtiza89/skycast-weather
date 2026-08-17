import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { HourlyPoint } from '../api'
import { formatHour } from '../weatherCodes'

type HourlyChartProps = {
  hourly: HourlyPoint[]
}

type TooltipPayload = {
  payload?: HourlyPoint
}

type ChartTooltipProps = {
  active?: boolean
  payload?: ReadonlyArray<TooltipPayload>
}

function ChartTooltip({ active, payload }: ChartTooltipProps) {
  if (!active || !payload?.[0]?.payload) return null
  const point = payload[0].payload
  return (
    <div className="rounded-xl border border-white/20 bg-slate-950/80 px-3 py-2 text-xs text-white shadow-xl backdrop-blur-xl">
      <p className="text-white/60">{formatHour(point.time)}</p>
      <p className="mt-0.5 text-sm font-medium">{point.temperature.toFixed(1)}°</p>
      <p className="text-sky-200/90">{Math.round(point.precipitationProbability)}% rain</p>
    </div>
  )
}

export function HourlyChart({ hourly }: HourlyChartProps) {
  return (
    <section className="glass p-5 sm:p-6">
      <div className="mb-4 flex items-end justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold tracking-[0.18em] text-white/70 uppercase">Next 24 hours</h3>
          <p className="mt-1 text-lg font-medium text-white">Temperature curve</p>
        </div>
        <p className="text-xs text-white/55">Local time</p>
      </div>
      <div className="h-56 w-full sm:h-64">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={hourly} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
            <defs>
              <linearGradient id="skycastTemp" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#ffffff" stopOpacity={0.45} />
                <stop offset="100%" stopColor="#ffffff" stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis
              dataKey="time"
              tickFormatter={formatHour}
              interval={3}
              tick={{ fill: 'rgba(255,255,255,0.72)', fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tickFormatter={(value: number) => `${Math.round(value)}°`}
              tick={{ fill: 'rgba(255,255,255,0.72)', fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              width={42}
            />
            <Tooltip content={<ChartTooltip />} cursor={{ stroke: 'rgba(255,255,255,0.25)' }} />
            <Area
              type="monotone"
              dataKey="temperature"
              stroke="#ffffff"
              strokeWidth={2.4}
              fill="url(#skycastTemp)"
              dot={false}
              activeDot={{ r: 5, fill: '#fff', strokeWidth: 0 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
  )
}
