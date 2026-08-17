import { Droplets, Thermometer, Wind } from 'lucide-react'
import type { ReactNode } from 'react'
import type { CurrentWeather, DailyPoint, Place } from '../api'
import { placeSubtitle } from '../api'
import { formatClock, formatLongDate, getWeatherInfo } from '../weatherCodes'
import { WeatherIcon } from './WeatherIcon'

type CurrentCardProps = {
  place: Place
  current: CurrentWeather
  today: DailyPoint
}

export function CurrentCard({ place, current, today }: CurrentCardProps) {
  const info = getWeatherInfo(current.weatherCode, current.isDay)

  return (
    <section className="glass relative overflow-hidden p-6 sm:p-8">
      <div className="pointer-events-none absolute -right-8 -top-10 text-white/15">
        <WeatherIcon name={info.icon} size={220} />
      </div>

      <div className="relative">
        <p className="text-[0.7rem] font-semibold tracking-[0.28em] text-white/70 uppercase">
          {placeSubtitle(place) || 'SkyCast'}
        </p>
        <h2 className="mt-1 font-semibold tracking-tight text-white text-3xl sm:text-4xl">{place.name}</h2>
        <p className="mt-1 text-sm text-white/70">
          {formatLongDate(current.time)} · {formatClock(current.time)}
        </p>

        <div className="mt-6 flex flex-wrap items-end gap-x-6 gap-y-3">
          <p className="text-[6.5rem] leading-none font-light tracking-tighter text-white sm:text-[7.5rem]">
            {Math.round(current.temperature)}
            <span className="align-top text-4xl font-light">°</span>
          </p>
          <div className="mb-3">
            <p className="flex items-center gap-2 text-lg font-medium text-white">
              <WeatherIcon name={info.icon} size={22} />
              {info.description}
            </p>
            <p className="mt-1 text-sm text-white/70">
              H {Math.round(today.tempMax)}° · L {Math.round(today.tempMin)}°
            </p>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-3 gap-3">
          <Metric
            icon={<Thermometer className="size-4" />}
            label="Feels like"
            value={`${Math.round(current.feelsLike)}°`}
          />
          <Metric
            icon={<Droplets className="size-4" />}
            label="Humidity"
            value={`${Math.round(current.humidity)}%`}
          />
          <Metric
            icon={<Wind className="size-4" />}
            label="Wind"
            value={`${Math.round(current.windSpeed)} km/h`}
          />
        </div>
      </div>
    </section>
  )
}

function Metric({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-white/12 bg-white/8 px-3 py-3">
      <p className="flex items-center gap-1.5 text-[0.7rem] tracking-wide text-white/60 uppercase">
        {icon}
        {label}
      </p>
      <p className="mt-1 text-lg font-medium text-white">{value}</p>
    </div>
  )
}
