import { CloudSun, Loader2 } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  fetchWeatherBundle,
  fetchWeatherByCoords,
  getDemoBundle,
  KARACHI,
  loadRecents,
  pushRecent,
} from './api'
import type { Place, WeatherBundle } from './api'
import { AirQualityCard } from './components/AirQualityCard'
import { AmbientScene } from './components/AmbientScene'
import { CurrentCard } from './components/CurrentCard'
import { DemoBanner } from './components/DemoBanner'
import { ForecastStrip } from './components/ForecastStrip'
import { HourlyChart } from './components/HourlyChart'
import { RecentSearches } from './components/RecentSearches'
import { SearchBar } from './components/SearchBar'
import { getWeatherInfo, themeClass } from './weatherCodes'

export default function App() {
  const [bundle, setBundle] = useState<WeatherBundle | null>(null)
  const [demo, setDemo] = useState(false)
  const [loading, setLoading] = useState(true)
  const [geoLoading, setGeoLoading] = useState(false)
  const [geoError, setGeoError] = useState<string | null>(null)
  const [recents, setRecents] = useState<Place[]>(() => loadRecents())
  const [lastPlace, setLastPlace] = useState<Place>(KARACHI)

  const loadPlace = useCallback(async (place: Place) => {
    setLoading(true)
    setGeoError(null)
    setLastPlace(place)
    try {
      const next = await fetchWeatherBundle(place)
      setBundle(next)
      setDemo(false)
      setRecents(pushRecent(next.place))
    } catch {
      setBundle(getDemoBundle())
      setDemo(true)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    const first = loadRecents()[0] ?? KARACHI
    void loadPlace(first)
  }, [loadPlace])

  const onGeo = useCallback(() => {
    if (!navigator.geolocation) {
      setGeoError('Geolocation is not supported in this browser.')
      return
    }

    setGeoLoading(true)
    setGeoError(null)
    navigator.geolocation.getCurrentPosition(
      (position) => {
        void (async () => {
          try {
            const next = await fetchWeatherByCoords(
              position.coords.latitude,
              position.coords.longitude,
            )
            setBundle(next)
            setDemo(false)
            setLastPlace(next.place)
            setRecents(pushRecent(next.place))
          } catch {
            setBundle(getDemoBundle())
            setDemo(true)
          } finally {
            setGeoLoading(false)
            setLoading(false)
          }
        })()
      },
      () => {
        setGeoError('Location permission was denied.')
        setGeoLoading(false)
      },
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 300_000 },
    )
  }, [])

  const theme = useMemo(() => {
    if (!bundle) return 'clear-day' as const
    return getWeatherInfo(bundle.current.weatherCode, bundle.current.isDay).theme
  }, [bundle])

  const today = bundle?.daily[0]

  return (
    <div className={`sky-root ${themeClass(theme)}`}>
      <AmbientScene theme={theme} />

      <div className="relative z-10 mx-auto flex min-h-dvh max-w-6xl flex-col px-4 py-6 sm:px-6 lg:py-10">
        <header className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p className="flex items-center gap-2 text-[0.7rem] font-semibold tracking-[0.32em] text-white/70 uppercase">
              <CloudSun className="size-4" />
              SkyCast
            </p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              Real-time weather &amp; forecast
            </h1>
            <p className="mt-2 max-w-md text-sm text-white/70">
              Search a city or use your location. Conditions, the next 24 hours, a 7-day outlook, and
              air quality — no API key required.
            </p>
          </div>
          <div className="w-full max-w-xl">
            <SearchBar onSelect={(place) => void loadPlace(place)} onGeo={onGeo} geoLoading={geoLoading} />
            {geoError && <p className="mt-2 text-xs text-amber-100/90">{geoError}</p>}
          </div>
        </header>

        <div className="mt-5">
          <RecentSearches places={recents} active={bundle?.place} onSelect={(place) => void loadPlace(place)} />
        </div>

        {demo && (
          <div className="mt-5">
            <DemoBanner onRetry={() => void loadPlace(lastPlace)} />
          </div>
        )}

        <main className={`mt-6 flex-1 ${loading ? 'opacity-70' : ''} transition-opacity`}>
          {!bundle || !today ? (
            <div className="glass flex min-h-72 items-center justify-center gap-3 text-white/80">
              <Loader2 className="size-5 animate-spin" />
              Reading the sky…
            </div>
          ) : (
            <div className="grid gap-5 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <CurrentCard place={bundle.place} current={bundle.current} today={today} />
              </div>
              <div className="lg:col-span-5">
                <AirQualityCard air={bundle.air} />
              </div>
              <div className="lg:col-span-12">
                <HourlyChart hourly={bundle.hourly} />
              </div>
              <div className="lg:col-span-12">
                <ForecastStrip daily={bundle.daily} />
              </div>
            </div>
          )}
        </main>

        <footer className="mt-8 text-center text-xs text-white/50">
          Weather, forecast, and air quality from{' '}
          <a
            className="underline decoration-white/30 underline-offset-2 hover:text-white/80"
            href="https://open-meteo.com/"
            target="_blank"
            rel="noreferrer"
          >
            Open-Meteo
          </a>
          . No API key required.
        </footer>
      </div>
    </div>
  )
}
