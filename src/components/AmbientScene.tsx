import type { ThemeId } from '../weatherCodes'

const RAIN_STREAKS = [6, 14, 22, 31, 39, 48, 57, 66, 74, 83, 91]
const SNOW_FLAKES = [
  { left: 8, delay: 0, size: 6 },
  { left: 18, delay: 1.2, size: 4 },
  { left: 27, delay: 0.4, size: 7 },
  { left: 39, delay: 2.1, size: 5 },
  { left: 48, delay: 0.8, size: 6 },
  { left: 59, delay: 1.7, size: 4 },
  { left: 68, delay: 0.2, size: 8 },
  { left: 79, delay: 1.4, size: 5 },
  { left: 88, delay: 2.4, size: 6 },
]

type AmbientSceneProps = {
  theme: ThemeId
}

export function AmbientScene({ theme }: AmbientSceneProps) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <div className="sky-orb sky-orb-a" />
      <div className="sky-orb sky-orb-b" />

      {(theme === 'clear-day' || theme === 'clear-night') && (
        <div className={`sky-luminary ${theme === 'clear-day' ? 'sky-sun' : 'sky-moon'}`} />
      )}

      {theme === 'clear-night' && <div className="sky-stars" />}

      {theme === 'rain' &&
        RAIN_STREAKS.map((left) => (
          <span key={left} className="sky-raindrop" style={{ left: `${left}%`, animationDelay: `${left / 40}s` }} />
        ))}

      {theme === 'snow' &&
        SNOW_FLAKES.map((flake) => (
          <span
            key={flake.left}
            className="sky-snowflake"
            style={{
              left: `${flake.left}%`,
              width: flake.size,
              height: flake.size,
              animationDelay: `${flake.delay}s`,
            }}
          />
        ))}

      {theme === 'storm' && <div className="sky-flash" />}
      <div className="sky-vignette" />
    </div>
  )
}
