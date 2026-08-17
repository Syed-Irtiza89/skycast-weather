import { Clock3 } from 'lucide-react'
import type { Place } from '../api'
import { placeSubtitle } from '../api'

type RecentSearchesProps = {
  places: Place[]
  active?: Place | null
  onSelect: (place: Place) => void
}

export function RecentSearches({ places, active, onSelect }: RecentSearchesProps) {
  if (places.length === 0) return null

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="mr-1 inline-flex items-center gap-1 text-[0.7rem] font-medium tracking-wider text-white/55 uppercase">
        <Clock3 className="size-3.5" />
        Recent
      </span>
      {places.map((place) => {
        const selected =
          active != null && active.latitude === place.latitude && active.longitude === place.longitude
        return (
          <button
            key={`${place.latitude}-${place.longitude}`}
            type="button"
            onClick={() => onSelect(place)}
            className={`rounded-full border px-3 py-1.5 text-xs backdrop-blur-xl transition ${
              selected
                ? 'border-white/45 bg-white/22 text-white'
                : 'border-white/18 bg-white/10 text-white/80 hover:bg-white/18'
            }`}
          >
            {place.name}
            {placeSubtitle(place) ? (
              <span className="ml-1 text-white/50">{place.country}</span>
            ) : null}
          </button>
        )
      })}
    </div>
  )
}
