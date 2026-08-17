const GEOCODE_URL = 'https://geocoding-api.open-meteo.com/v1/search'
const REVERSE_URL = 'https://geocoding-api.open-meteo.com/v1/reverse'
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast'
const AIR_URL = 'https://air-quality-api.open-meteo.com/v1/air-quality'
const RECENT_KEY = 'skycast.recent-places'
const RECENT_LIMIT = 6

export type Place = {
  name: string
  country: string
  admin1?: string
  latitude: number
  longitude: number
}

export type CurrentWeather = {
  time: string
  temperature: number
  feelsLike: number
  humidity: number
  windSpeed: number
  weatherCode: number
  isDay: boolean
}

export type HourlyPoint = {
  time: string
  temperature: number
  precipitationProbability: number
}

export type DailyPoint = {
  date: string
  weatherCode: number
  tempMax: number
  tempMin: number
  precipitation: number
}

export type AirQuality = {
  usAqi: number
  europeanAqi: number
  pm25: number
  pm10: number
}

export type WeatherBundle = {
  place: Place
  current: CurrentWeather
  hourly: HourlyPoint[]
  daily: DailyPoint[]
  air: AirQuality | null
}

export const KARACHI: Place = {
  name: 'Karachi',
  country: 'Pakistan',
  admin1: 'Sindh',
  latitude: 24.8607,
  longitude: 67.0011,
}

type GeocodeHit = {
  name: string
  latitude: number
  longitude: number
  country?: string
  admin1?: string
}

type ForecastResponse = {
  latitude: number
  longitude: number
  current: {
    time: string
    temperature_2m: number
    relative_humidity_2m: number
    apparent_temperature: number
    weather_code: number
    wind_speed_10m: number
    is_day: number
  }
  hourly: {
    time: string[]
    temperature_2m: Array<number | null>
    precipitation_probability: Array<number | null>
  }
  daily: {
    time: string[]
    weather_code: Array<number | null>
    temperature_2m_max: Array<number | null>
    temperature_2m_min: Array<number | null>
    precipitation_sum: Array<number | null>
  }
}

type AirResponse = {
  current?: {
    us_aqi?: number | null
    pm2_5?: number | null
    pm10?: number | null
    european_aqi?: number | null
  }
}

async function getJson<T>(url: string): Promise<T> {
  const response = await fetch(url)
  if (!response.ok) {
    throw new Error(`Request failed (${response.status})`)
  }
  return (await response.json()) as T
}

function toPlace(hit: GeocodeHit): Place {
  const place: Place = {
    name: hit.name,
    country: hit.country ?? '',
    latitude: hit.latitude,
    longitude: hit.longitude,
  }
  if (hit.admin1) place.admin1 = hit.admin1
  return place
}

export function placeSubtitle(place: Place): string {
  return [place.admin1, place.country].filter(Boolean).join(', ')
}

export async function searchCities(name: string): Promise<Place[]> {
  const query = name.trim()
  if (query.length < 2) return []

  const url = `${GEOCODE_URL}?name=${encodeURIComponent(query)}&count=5&language=en&format=json`
  const data = await getJson<{ results?: GeocodeHit[] }>(url)
  return (data.results ?? []).map(toPlace)
}

export async function reverseGeocode(latitude: number, longitude: number): Promise<Place> {
  try {
    const url = `${REVERSE_URL}?latitude=${latitude}&longitude=${longitude}&language=en&format=json`
    const data = await getJson<{ results?: GeocodeHit[] }>(url)
    const hit = data.results?.[0]
    if (hit) return toPlace(hit)
  } catch {
    // Fall through to a coordinate label so weather can still load.
  }

  return {
    name: 'Current location',
    country: `${latitude.toFixed(2)}°, ${longitude.toFixed(2)}°`,
    latitude,
    longitude,
  }
}

function mapHourly(forecast: ForecastResponse): HourlyPoint[] {
  const now = Date.now()
  const points = forecast.hourly.time.map((time, index) => ({
    time,
    temperature: forecast.hourly.temperature_2m[index] ?? 0,
    precipitationProbability: forecast.hourly.precipitation_probability[index] ?? 0,
  }))
  const start = points.findIndex((point) => new Date(point.time).getTime() >= now)
  const from = start === -1 ? 0 : start
  return points.slice(from, from + 24)
}

function mapDaily(forecast: ForecastResponse): DailyPoint[] {
  return forecast.daily.time.slice(0, 7).map((date, index) => ({
    date,
    weatherCode: forecast.daily.weather_code[index] ?? 0,
    tempMax: forecast.daily.temperature_2m_max[index] ?? 0,
    tempMin: forecast.daily.temperature_2m_min[index] ?? 0,
    precipitation: forecast.daily.precipitation_sum[index] ?? 0,
  }))
}

function mapAir(data: AirResponse): AirQuality | null {
  const current = data.current
  if (current?.us_aqi == null) return null
  return {
    usAqi: current.us_aqi,
    europeanAqi: current.european_aqi ?? 0,
    pm25: current.pm2_5 ?? 0,
    pm10: current.pm10 ?? 0,
  }
}

async function fetchForecast(latitude: number, longitude: number): Promise<ForecastResponse> {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current:
      'temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,is_day',
    hourly: 'temperature_2m,precipitation_probability',
    daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum',
    timezone: 'auto',
  })
  const forecast = await getJson<ForecastResponse>(`${FORECAST_URL}?${params.toString()}`)
  if (!forecast.current || !forecast.hourly || !forecast.daily) {
    throw new Error('Incomplete forecast')
  }
  return forecast
}

async function fetchAir(latitude: number, longitude: number): Promise<AirQuality | null> {
  try {
    const params = new URLSearchParams({
      latitude: String(latitude),
      longitude: String(longitude),
      current: 'us_aqi,pm2_5,pm10,european_aqi',
    })
    return mapAir(await getJson<AirResponse>(`${AIR_URL}?${params.toString()}`))
  } catch {
    return null
  }
}

function assemble(place: Place, forecast: ForecastResponse, air: AirQuality | null): WeatherBundle {
  const { current } = forecast
  return {
    place,
    current: {
      time: current.time,
      temperature: current.temperature_2m,
      feelsLike: current.apparent_temperature,
      humidity: current.relative_humidity_2m,
      windSpeed: current.wind_speed_10m,
      weatherCode: current.weather_code,
      isDay: current.is_day === 1,
    },
    hourly: mapHourly(forecast),
    daily: mapDaily(forecast),
    air,
  }
}

export async function fetchWeatherBundle(place: Place): Promise<WeatherBundle> {
  const [forecast, air] = await Promise.all([
    fetchForecast(place.latitude, place.longitude),
    fetchAir(place.latitude, place.longitude),
  ])
  return assemble(place, forecast, air)
}

export async function fetchWeatherByCoords(latitude: number, longitude: number): Promise<WeatherBundle> {
  const [forecast, air] = await Promise.all([
    fetchForecast(latitude, longitude),
    fetchAir(latitude, longitude),
  ])
  const place = await reverseGeocode(forecast.latitude, forecast.longitude)
  return assemble(place, forecast, air)
}

function isPlace(value: unknown): value is Place {
  if (typeof value !== 'object' || value === null) return false
  const record = value as Record<string, unknown>
  return (
    typeof record.name === 'string' &&
    typeof record.country === 'string' &&
    typeof record.latitude === 'number' &&
    typeof record.longitude === 'number'
  )
}

export function loadRecents(): Place[] {
  try {
    const raw = localStorage.getItem(RECENT_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(isPlace).slice(0, RECENT_LIMIT)
  } catch {
    return []
  }
}

export function pushRecent(place: Place): Place[] {
  const rest = loadRecents().filter(
    (item) => item.latitude !== place.latitude || item.longitude !== place.longitude,
  )
  const next = [place, ...rest].slice(0, RECENT_LIMIT)
  localStorage.setItem(RECENT_KEY, JSON.stringify(next))
  return next
}

export function getDemoBundle(): WeatherBundle {
  const now = new Date()
  now.setMinutes(0, 0, 0)

  const hourly: HourlyPoint[] = Array.from({ length: 24 }, (_, index) => {
    const time = new Date(now)
    time.setHours(now.getHours() + index)
    const hour = time.getHours()
    const wave = Math.sin(((hour - 15) / 24) * Math.PI * 2)
    return {
      time: time.toISOString(),
      temperature: Math.round((31 + wave * 4) * 10) / 10,
      precipitationProbability: hour >= 16 && hour <= 19 ? 25 : 8,
    }
  })

  const dailyOffsets = [0, 1.2, -0.8, 1.6, 0.4, -1.4, 0.9]
  const dailyCodes = [2, 1, 3, 80, 2, 0, 1]
  const daily: DailyPoint[] = dailyOffsets.map((offset, index) => {
    const date = new Date(now)
    date.setDate(now.getDate() + index)
    const iso = date.toISOString().slice(0, 10)
    return {
      date: iso,
      weatherCode: dailyCodes[index] ?? 1,
      tempMax: Math.round((34 + offset) * 10) / 10,
      tempMin: Math.round((26 + offset * 0.6) * 10) / 10,
      precipitation: index === 3 ? 4.2 : 0.1 * index,
    }
  })

  return {
    place: KARACHI,
    current: {
      time: now.toISOString(),
      temperature: 32.4,
      feelsLike: 36.1,
      humidity: 68,
      windSpeed: 18.5,
      weatherCode: 2,
      isDay: now.getHours() >= 6 && now.getHours() < 19,
    },
    hourly,
    daily,
    air: {
      usAqi: 84,
      europeanAqi: 42,
      pm25: 22.4,
      pm10: 41.8,
    },
  }
}
