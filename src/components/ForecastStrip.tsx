import { Droplets } from 'lucide-react'
import type { DailyPoint } from '../api'
import { formatWeekday, getWeatherInfo } from '../weatherCodes'
import { WeatherIcon } from './WeatherIcon'

type ForecastStripProps = {
  daily: DailyPoint[]
}

export function ForecastStrip({ daily }: ForecastStripProps) {
  return (
    <section className="glass p-5 sm:p-6">
      <h3 className="text-sm font-semibold tracking-[0.18em] text-white/70 uppercase">7-day outlook</h3>
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
        {daily.map((day, index) => {
          const info = getWeatherInfo(day.weatherCode, true)
          return (
            <article
              key={day.date}
              className="rounded-2xl border border-white/12 bg-white/8 px-3 py-4 text-center"
            >
              <p className="text-xs font-medium tracking-wide text-white/65 uppercase">
                {index === 0 ? 'Today' : formatWeekday(day.date)}
              </p>
              <div className="mt-3 flex justify-center text-white">
                <WeatherIcon name={info.icon} size={30} />
              </div>
              <p className="mt-3 text-sm text-white/80">{info.description}</p>
              <p className="mt-2 text-lg font-medium text-white">
                {Math.round(day.tempMax)}°
                <span className="ml-1 text-sm font-normal text-white/55">{Math.round(day.tempMin)}°</span>
              </p>
              <p className="mt-2 flex items-center justify-center gap-1 text-xs text-sky-100/80">
                <Droplets className="size-3" />
                {day.precipitation.toFixed(1)} mm
              </p>
            </article>
          )
        })}
      </div>
    </section>
  )
}
