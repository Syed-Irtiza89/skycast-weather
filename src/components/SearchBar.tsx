import { Loader2, LocateFixed, Search } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import { placeSubtitle, searchCities } from '../api'
import type { Place } from '../api'

type SearchBarProps = {
  onSelect: (place: Place) => void
  onGeo: () => void
  geoLoading: boolean
}

export function SearchBar({ onSelect, onGeo, geoLoading }: SearchBarProps) {
  const listId = useId()
  const rootRef = useRef<HTMLDivElement>(null)
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<Place[]>([])
  const [open, setOpen] = useState(false)
  const [searching, setSearching] = useState(false)
  const [active, setActive] = useState(0)

  useEffect(() => {
    const trimmed = query.trim()
    if (trimmed.length < 2) {
      setResults([])
      setSearching(false)
      return
    }

    const handle = window.setTimeout(() => {
      void (async () => {
        setSearching(true)
        try {
          const next = await searchCities(trimmed)
          setResults(next)
          setActive(0)
          setOpen(true)
        } catch {
          setResults([])
        } finally {
          setSearching(false)
        }
      })()
    }, 280)

    return () => window.clearTimeout(handle)
  }, [query])

  useEffect(() => {
    function onPointer(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', onPointer)
    return () => document.removeEventListener('pointerdown', onPointer)
  }, [])

  function choose(place: Place) {
    setQuery(`${place.name}${place.country ? `, ${place.country}` : ''}`)
    setOpen(false)
    onSelect(place)
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Escape') {
      setOpen(false)
      return
    }
    if (!open || results.length === 0) return
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setActive((index) => (index + 1) % results.length)
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActive((index) => (index - 1 + results.length) % results.length)
    } else if (event.key === 'Enter') {
      event.preventDefault()
      const place = results[active]
      if (place) choose(place)
    }
  }

  return (
    <div ref={rootRef} className="flex w-full items-stretch gap-2">
      <div className="relative min-w-0 flex-1">
        <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-white/70" />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onFocus={() => {
            if (results.length > 0) setOpen(true)
          }}
          onKeyDown={onKeyDown}
          placeholder="Search any city…"
          autoComplete="off"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={open}
          aria-controls={listId}
          className="h-12 w-full rounded-2xl border border-white/20 bg-white/12 pr-10 pl-11 text-sm text-white shadow-lg shadow-black/10 outline-none backdrop-blur-xl placeholder:text-white/50 focus:border-white/45"
        />
        {searching && (
          <Loader2 className="absolute top-1/2 right-3.5 size-4 -translate-y-1/2 animate-spin text-white/70" />
        )}
        {open && results.length > 0 && (
          <ul
            id={listId}
            role="listbox"
            className="absolute z-30 mt-2 w-full overflow-hidden rounded-2xl border border-white/18 bg-slate-950/75 py-1 shadow-2xl backdrop-blur-2xl"
          >
            {results.map((place, index) => (
              <li key={`${place.latitude}-${place.longitude}-${place.name}`} role="option" aria-selected={index === active}>
                <button
                  type="button"
                  onMouseEnter={() => setActive(index)}
                  onClick={() => choose(place)}
                  className={`flex w-full flex-col px-4 py-2.5 text-left ${
                    index === active ? 'bg-white/16' : 'hover:bg-white/10'
                  }`}
                >
                  <span className="text-sm font-medium text-white">{place.name}</span>
                  <span className="text-xs text-white/60">{placeSubtitle(place)}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <button
        type="button"
        onClick={onGeo}
        disabled={geoLoading}
        aria-label="Use my location"
        className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/20 bg-white/12 text-white shadow-lg shadow-black/10 backdrop-blur-xl transition hover:bg-white/20 disabled:opacity-60"
      >
        {geoLoading ? <Loader2 className="size-5 animate-spin" /> : <LocateFixed className="size-5" />}
      </button>
    </div>
  )
}
