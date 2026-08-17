import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudMoon,
  CloudRain,
  CloudSnow,
  CloudSun,
  Moon,
  Sun,
} from 'lucide-react'
import type { WeatherIconKey } from '../weatherCodes'

const ICONS = {
  sun: Sun,
  moon: Moon,
  'cloud-sun': CloudSun,
  'cloud-moon': CloudMoon,
  cloud: Cloud,
  fog: CloudFog,
  drizzle: CloudDrizzle,
  rain: CloudRain,
  snow: CloudSnow,
  storm: CloudLightning,
} as const

type WeatherIconProps = {
  name: WeatherIconKey
  className?: string
  size?: number
}

export function WeatherIcon({ name, className, size = 28 }: WeatherIconProps) {
  const Icon = ICONS[name]
  return <Icon className={className} size={size} strokeWidth={1.55} aria-hidden="true" />
}
