export type ThemeId =
  | 'clear-day'
  | 'clear-night'
  | 'rain'
  | 'snow'
  | 'clouds'
  | 'storm'

export type WeatherIconKey =
  | 'sun'
  | 'moon'
  | 'cloud-sun'
  | 'cloud-moon'
  | 'cloud'
  | 'fog'
  | 'drizzle'
  | 'rain'
  | 'snow'
  | 'storm'

export type WeatherInfo = {
  description: string
  theme: ThemeId
  icon: WeatherIconKey
}

const THEME_CLASS: Record<ThemeId, string> = {
  'clear-day': 'sky-clear-day',
  'clear-night': 'sky-clear-night',
  rain: 'sky-rain',
  snow: 'sky-snow',
  clouds: 'sky-clouds',
  storm: 'sky-storm',
}

export function themeClass(theme: ThemeId): string {
  return THEME_CLASS[theme]
}

export function getWeatherInfo(code: number, isDay: boolean): WeatherInfo {
  if (code === 0) {
    return {
      description: 'Clear sky',
      theme: isDay ? 'clear-day' : 'clear-night',
      icon: isDay ? 'sun' : 'moon',
    }
  }

  if (code === 1) {
    return {
      description: 'Mainly clear',
      theme: isDay ? 'clear-day' : 'clear-night',
      icon: isDay ? 'sun' : 'moon',
    }
  }

  if (code === 2) {
    return {
      description: 'Partly cloudy',
      theme: 'clouds',
      icon: isDay ? 'cloud-sun' : 'cloud-moon',
    }
  }

  if (code === 3) {
    return {
      description: 'Overcast',
      theme: 'clouds',
      icon: 'cloud',
    }
  }

  if (code === 45 || code === 48) {
    return {
      description: code === 48 ? 'Rime fog' : 'Fog',
      theme: 'clouds',
      icon: 'fog',
    }
  }

  if (code === 51 || code === 53 || code === 55) {
    const weight = code === 51 ? 'Light' : code === 53 ? 'Moderate' : 'Dense'
    return { description: `${weight} drizzle`, theme: 'rain', icon: 'drizzle' }
  }

  if (code === 56 || code === 57) {
    return {
      description: code === 56 ? 'Light freezing drizzle' : 'Dense freezing drizzle',
      theme: 'rain',
      icon: 'drizzle',
    }
  }

  if (code === 61 || code === 63 || code === 65) {
    const weight = code === 61 ? 'Slight' : code === 63 ? 'Moderate' : 'Heavy'
    return { description: `${weight} rain`, theme: 'rain', icon: 'rain' }
  }

  if (code === 66 || code === 67) {
    return {
      description: code === 66 ? 'Light freezing rain' : 'Heavy freezing rain',
      theme: 'rain',
      icon: 'rain',
    }
  }

  if (code === 71 || code === 73 || code === 75) {
    const weight = code === 71 ? 'Slight' : code === 73 ? 'Moderate' : 'Heavy'
    return { description: `${weight} snowfall`, theme: 'snow', icon: 'snow' }
  }

  if (code === 77) {
    return { description: 'Snow grains', theme: 'snow', icon: 'snow' }
  }

  if (code === 80 || code === 81 || code === 82) {
    const weight = code === 80 ? 'Slight' : code === 81 ? 'Moderate' : 'Violent'
    return { description: `${weight} rain showers`, theme: 'rain', icon: 'rain' }
  }

  if (code === 85 || code === 86) {
    return {
      description: code === 85 ? 'Slight snow showers' : 'Heavy snow showers',
      theme: 'snow',
      icon: 'snow',
    }
  }

  if (code === 95 || code === 96 || code === 99) {
    return {
      description:
        code === 95
          ? 'Thunderstorm'
          : code === 96
            ? 'Thunderstorm with hail'
            : 'Severe thunderstorm with hail',
      theme: 'storm',
      icon: 'storm',
    }
  }

  return {
    description: 'Unknown conditions',
    theme: isDay ? 'clear-day' : 'clear-night',
    icon: isDay ? 'sun' : 'moon',
  }
}

export type AqiInfo = {
  label: string
  detail: string
  tone: string
}

export function getAqiInfo(usAqi: number): AqiInfo {
  if (usAqi <= 50) {
    return { label: 'Good', detail: 'Air is satisfactory for most people', tone: 'bg-emerald-400/90' }
  }
  if (usAqi <= 100) {
    return { label: 'Moderate', detail: 'Unusually sensitive people should take care', tone: 'bg-lime-300/90' }
  }
  if (usAqi <= 150) {
    return {
      label: 'Sensitive',
      detail: 'Sensitive groups may feel effects',
      tone: 'bg-amber-400/90',
    }
  }
  if (usAqi <= 200) {
    return { label: 'Unhealthy', detail: 'Everyone may begin to feel effects', tone: 'bg-orange-500/90' }
  }
  if (usAqi <= 300) {
    return { label: 'Very unhealthy', detail: 'Health warnings of emergency conditions', tone: 'bg-red-500/90' }
  }
  return { label: 'Hazardous', detail: 'Serious health effects for everyone', tone: 'bg-fuchsia-700/90' }
}

export function formatHour(iso: string): string {
  return new Date(iso).toLocaleTimeString(undefined, { hour: 'numeric' })
}

export function formatClock(iso: string): string {
  return new Date(iso).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })
}

export function formatWeekday(isoDate: string): string {
  return new Date(`${isoDate}T12:00:00`).toLocaleDateString(undefined, { weekday: 'short' })
}

export function formatLongDate(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  })
}
