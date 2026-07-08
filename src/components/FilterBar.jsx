import { useState, useRef, useEffect } from 'react'
import PropTypes from 'prop-types'
import { fetchDestinations } from '../api/tours.js'

const MEAL_OPTIONS = [
  { label: 'Breakfast (BB)', value: 'BB' },
  { label: 'Half-board (HB)', value: 'HB' },
  { label: 'Full-board (FB)', value: 'FB' },
  { label: 'All inclusive (AI)', value: 'AI' },
]

const TOUR_TYPE_OPTIONS = [
  { label: 'Resorts', value: 'RESORT' },
  { label: 'Cruises', value: 'CRUISE' },
  { label: 'Hikes', value: 'HIKE' },
]

const DURATION_OPTIONS = [
  { label: '1-3 days', value: '' },
  { label: '4-7 days', value: '7 days' },
  { label: '8-12 days', value: '10 days' },
  { label: '13+ days', value: '12 days' },
]

function formatDateLabel(startDate, endDate, duration) {
  const fmt = (d) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  if (startDate && endDate) {
    const s = new Date(startDate + 'T00:00:00')
    const e = new Date(endDate + 'T00:00:00')
    const diff = Math.round((e - s) / (1000 * 60 * 60 * 24))
    return `${fmt(s)} - ${fmt(e)}, ${diff} days`
  }
  if (startDate && duration) {
    const s = new Date(startDate + 'T00:00:00')
    return `${fmt(s)}, ${duration}`
  }
  if (startDate) {
    const s = new Date(startDate + 'T00:00:00')
    return `${fmt(s)}, any duration`
  }
  if (duration) return `Any start date, ${duration}`
  return null
}

export default function FilterBar({
  destination, setDestination,
  startDate, setStartDate,
  endDate, setEndDate,
  duration, setDuration,
  adults, setAdults,
  children, setChildren,
  mealPlan, setMealPlan,
  tourType, setTourType,
  onSearch,
}) {
  const [destOpen, setDestOpen] = useState(false)
  const [destSuggestions, setDestSuggestions] = useState([])
  const [destInput, setDestInput] = useState(destination || '')
  const [dateOpen, setDateOpen] = useState(false)
  const [guestOpen, setGuestOpen] = useState(false)
  const [mealOpen, setMealOpen] = useState(false)
  const [typeOpen, setTypeOpen] = useState(false)

  const destRef = useRef(null)
  const dateRef = useRef(null)
  const guestRef = useRef(null)
  const mealRef = useRef(null)
  const typeRef = useRef(null)

  useClickOutside(destRef, () => setDestOpen(false))
  useClickOutside(dateRef, () => setDateOpen(false))
  useClickOutside(guestRef, () => setGuestOpen(false))
  useClickOutside(mealRef, () => setMealOpen(false))
  useClickOutside(typeRef, () => setTypeOpen(false))

  // Destination autocomplete
  useEffect(() => {
    if (destInput.length >= 3) {
      const t = setTimeout(async () => {
        try {
          const results = await fetchDestinations(destInput)
          setDestSuggestions(results)
        } catch { setDestSuggestions([]) }
      }, 300)
      return () => clearTimeout(t)
    } else {
      setDestSuggestions([])
    }
  }, [destInput])

  const guestLabel = () => {
    const total = adults + children
    if (total === 1) return '1 adult'
    return `${total} adults`
  }

  const mealLabel = () => {
    if (mealPlan.length === 0) return 'Meal'
    return mealPlan.map(m => {
      const opt = MEAL_OPTIONS.find(o => o.value === m)
      return opt ? opt.label.split(' ')[0] : m
    }).join(', ')
  }

  const typeLabel = () => {
    if (tourType.length === 0) return 'Tour type'
    return tourType.map(t => {
      const opt = TOUR_TYPE_OPTIONS.find(o => o.value === t)
      return opt ? opt.label : t
    }).join(', ')
  }

  const toggleMeal = (val) => {
    setMealPlan(prev => prev.includes(val) ? prev.filter(v => v !== val) : [...prev, val])
  }

  const toggleType = (val) => {
    setTourType(prev => prev.includes(val) ? prev.filter(v => v !== val) : [...prev, val])
  }

  return (
    <div className="flex flex-wrap items-center gap-2 rounded-lg bg-white p-3 shadow-[var(--shadow-md)]">
      {/* Destination */}
      <div className="relative flex-1 min-w-[180px]" ref={destRef}>
        <button
          onClick={() => { setDestOpen(!destOpen); if (!destOpen) setDestInput(destination || '') }}
          className="flex w-full items-center gap-2 rounded-[4px] border border-[var(--color-border)] px-3 py-2.5 text-sm text-left"
        >
          <svg className="h-4 w-4 text-[var(--color-muted)] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
          </svg>
          <span className={`flex-1 truncate ${destination ? 'text-[var(--color-text)]' : 'text-[var(--color-muted)]'}`}>
            {destination || 'Any destination'}
          </span>
          {destination ? (
            <svg
              className="ml-auto h-4 w-4 text-[var(--color-muted)] hover:text-[var(--color-text)] shrink-0"
              fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}
              onClick={(e) => { e.stopPropagation(); setDestination(''); setDestInput('') }}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg className="ml-auto h-4 w-4 text-[var(--color-muted)]" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
            </svg>
          )}
        </button>
        {destOpen && (
          <div className="absolute left-0 top-full z-30 mt-1 w-full rounded-lg border border-[var(--color-border)] bg-white p-2 shadow-lg">
            <input
              type="text"
              className="w-full rounded border border-[var(--color-border)] px-3 py-2 text-sm outline-none focus:border-[var(--color-primary)]"
              placeholder="Type destination..."
              value={destInput}
              onChange={(e) => {
                const val = e.target.value
                setDestInput(val)
                if (val.trim() === '') setDestination('')
              }}
              autoFocus
            />
            {destSuggestions.length > 0 && (
              <ul className="mt-1 max-h-40 overflow-y-auto">
                {destSuggestions.map((d) => (
                  <li key={d}>
                    <button
                      className="w-full rounded px-3 py-1.5 text-left text-sm hover:bg-gray-50"
                      onClick={() => { setDestination(d); setDestInput(d); setDestOpen(false) }}
                    >
                      {d}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>

      {/* Date & Duration */}
      <div className="relative min-w-[180px]" ref={dateRef}>
        <button
          onClick={() => setDateOpen(!dateOpen)}
          className="flex w-full items-center gap-2 rounded-[4px] border border-[var(--color-border)] px-3 py-2.5 text-sm"
        >
          <svg className="h-4 w-4 text-[var(--color-muted)] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
          </svg>
          <span className={`flex-1 truncate ${startDate || endDate || duration ? 'text-[var(--color-text)]' : 'text-[var(--color-muted)]'}`}>
            {startDate || endDate || duration ? formatDateLabel(startDate, endDate, duration) : 'Any start date, any durati...'}
          </span>
          {startDate || endDate || duration ? (
            <svg
              className="ml-auto h-4 w-4 text-[var(--color-muted)] hover:text-[var(--color-text)] shrink-0"
              fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}
              onClick={(e) => { e.stopPropagation(); setStartDate(''); setEndDate(''); setDuration('') }}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg className="ml-auto h-4 w-4 text-[var(--color-muted)] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
            </svg>
          )}
        </button>
        {dateOpen && <DateDurationDropdown startDate={startDate} setStartDate={setStartDate} endDate={endDate} setEndDate={setEndDate} duration={duration} setDuration={setDuration} />}
      </div>

      {/* Guests */}
      <div className="relative min-w-[120px]" ref={guestRef}>
        <button
          onClick={() => setGuestOpen(!guestOpen)}
          className="flex w-full items-center gap-2 rounded-[4px] border border-[var(--color-border)] px-3 py-2.5 text-sm"
        >
          <svg className="h-4 w-4 text-[var(--color-muted)] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
          </svg>
          <span className="text-[var(--color-text)]">{guestLabel()}</span>
          <svg className="ml-auto h-4 w-4 text-[var(--color-muted)]" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
          </svg>
        </button>
        {guestOpen && (
          <div className="absolute left-0 top-full z-30 mt-1 w-52 rounded-lg border border-[var(--color-border)] bg-white p-4 shadow-lg">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-[var(--color-text)]">Adults</span>
              <div className="flex items-center gap-2">
                <button onClick={() => setAdults(Math.max(1, adults - 1))} className="h-7 w-7 rounded-full border border-[var(--color-border)] text-sm">−</button>
                <span className="w-6 text-center text-sm">{adults}</span>
                <button onClick={() => setAdults(adults + 1)} className="h-7 w-7 rounded-full border border-[var(--color-border)] text-sm">+</button>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-[var(--color-text)]">Children</span>
              <div className="flex items-center gap-2">
                <button onClick={() => setChildren(Math.max(0, children - 1))} className="h-7 w-7 rounded-full border border-[var(--color-border)] text-sm">−</button>
                <span className="w-6 text-center text-sm">{children}</span>
                <button onClick={() => setChildren(children + 1)} className="h-7 w-7 rounded-full border border-[var(--color-border)] text-sm">+</button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Meal */}
      <div className="relative w-[160px]" ref={mealRef}>
        <button
          onClick={() => setMealOpen(!mealOpen)}
          className="flex w-full items-center gap-2 rounded-[4px] border border-[var(--color-border)] px-3 py-2.5 text-sm"
        >
          <svg className="h-4 w-4 text-[var(--color-muted)] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 8.25v-1.5m0 1.5c-1.355 0-2.697.056-4.024.166C6.845 8.51 6 9.473 6 10.608v2.513m6-4.87c1.355 0 2.697.055 4.024.165C17.155 8.51 18 9.473 18 10.608v2.513m-3-4.87v-1.5m-6 1.5v-1.5m12 9.75l-1.5.75a3.354 3.354 0 01-3 0 3.354 3.354 0 00-3 0 3.354 3.354 0 01-3 0 3.354 3.354 0 00-3 0 3.354 3.354 0 01-3 0L3 16.5m15-3.38a48.474 48.474 0 00-6-.37c-2.032 0-4.034.125-6 .37" />
          </svg>
          <span className={`flex-1 truncate ${mealPlan.length ? 'text-[var(--color-text)]' : 'text-[var(--color-muted)]'}`}>{mealLabel()}</span>
          <svg className="ml-auto h-4 w-4 text-[var(--color-muted)] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
          </svg>
        </button>
        {mealOpen && (
          <div className="absolute left-0 top-full z-30 mt-1 w-52 rounded-lg border border-[var(--color-border)] bg-white p-3 shadow-lg">
            {MEAL_OPTIONS.map((opt) => (
              <label key={opt.value} className="flex items-center gap-2 py-1 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={mealPlan.includes(opt.value)}
                  onChange={() => toggleMeal(opt.value)}
                  className="accent-[var(--color-primary)]"
                />
                {opt.label}
              </label>
            ))}
          </div>
        )}
      </div>

      {/* Tour type */}
      <div className="relative w-[150px]" ref={typeRef}>
        <button
          onClick={() => setTypeOpen(!typeOpen)}
          className="flex w-full items-center gap-2 rounded-[4px] border border-[var(--color-border)] px-3 py-2.5 text-sm"
        >
          <svg className="h-4 w-4 text-[var(--color-muted)] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12.75 3.03v.568c0 .334.148.65.405.864l1.068.89c.442.369.535 1.01.216 1.49l-.51.766a2.25 2.25 0 01-1.161.886l-.143.048a1.107 1.107 0 00-.57 1.664c.369.555.169 1.307-.427 1.605L9 13.125l.423 1.059a.956.956 0 01-1.652.928l-.679-.906a1.125 1.125 0 00-1.906.172L4.5 15.75l-.612.153M12.75 3.031a9 9 0 00-8.862 12.872M12.75 3.031a9 9 0 016.69 14.036m0 0l-.177-.529A2.25 2.25 0 0017.128 15H16.5l-.324-.324a1.453 1.453 0 00-2.328.377l-.036.073a1.586 1.586 0 01-.982.816l-.99.282c-.55.157-.894.702-.8 1.267l.073.438c.08.474.49.821.97.821.846 0 1.598.542 1.865 1.345l.215.643m-4.313-2.065L9 20.25" />
          </svg>
          <span className={`flex-1 truncate ${tourType.length ? 'text-[var(--color-text)]' : 'text-[var(--color-muted)]'}`}>{typeLabel()}</span>
          <svg className="ml-auto h-4 w-4 text-[var(--color-muted)] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
          </svg>
        </button>
        {typeOpen && (
          <div className="absolute left-0 top-full z-30 mt-1 w-44 rounded-lg border border-[var(--color-border)] bg-white p-3 shadow-lg">
            {TOUR_TYPE_OPTIONS.map((opt) => (
              <label key={opt.value} className="flex items-center gap-2 py-1 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={tourType.includes(opt.value)}
                  onChange={() => toggleType(opt.value)}
                  className="accent-[var(--color-primary)]"
                />
                {opt.label}
              </label>
            ))}
          </div>
        )}
      </div>

      {/* Search button */}
      <button
        onClick={onSearch}
        className="rounded-[4px] bg-[var(--color-primary)] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[var(--color-primary-hover)] transition-colors"
      >
        Search
      </button>
    </div>
  )
}

function DateDurationDropdown({ startDate, setStartDate, endDate, setEndDate, duration, setDuration }) {
  const today = new Date()
  const initYear = startDate ? parseInt(startDate.split('-')[0]) : today.getFullYear()
  const initMonth = startDate ? parseInt(startDate.split('-')[1]) - 1 : today.getMonth()
  const [viewYear, setViewYear] = useState(initYear)
  const [viewMonth, setViewMonth] = useState(initMonth)
  // Track which date we're picking: 'start' or 'end'
  const [picking, setPicking] = useState(startDate ? 'end' : 'start')

  const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December']
  const DAYS = ['M','T','W','T','F','S','S']

  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate()
  const firstDay = (new Date(viewYear, viewMonth, 1).getDay() + 6) % 7 // Monday=0

  const prevMonth = () => {
    if (viewMonth === 0) { setViewMonth(11); setViewYear(viewYear - 1) }
    else setViewMonth(viewMonth - 1)
  }
  const nextMonth = () => {
    if (viewMonth === 11) { setViewMonth(0); setViewYear(viewYear + 1) }
    else setViewMonth(viewMonth + 1)
  }

  const toDateStr = (y, m, d) => {
    return `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
  }

  const selectDay = (day) => {
    const dateStr = toDateStr(viewYear, viewMonth, day)
    if (picking === 'start') {
      setStartDate(dateStr)
      setEndDate('')
      setPicking('end')
    } else {
      // If selected date is before start, swap
      if (startDate && dateStr < startDate) {
        setEndDate(startDate)
        setStartDate(dateStr)
      } else {
        setEndDate(dateStr)
      }
      setPicking('start')
    }
  }

  const parsedStart = startDate ? new Date(startDate + 'T00:00:00') : null
  const parsedEnd = endDate ? new Date(endDate + 'T00:00:00') : null

  const isDayInRange = (day) => {
    if (!parsedStart || !parsedEnd) return false
    const d = new Date(viewYear, viewMonth, day)
    return d > parsedStart && d < parsedEnd
  }

  const selectedStartDay = startDate ? parseInt(startDate.split('-')[2]) : null
  const selectedStartMonth = startDate ? parseInt(startDate.split('-')[1]) - 1 : null
  const selectedStartYear = startDate ? parseInt(startDate.split('-')[0]) : null

  const selectedEndDay = endDate ? parseInt(endDate.split('-')[2]) : null
  const selectedEndMonth = endDate ? parseInt(endDate.split('-')[1]) - 1 : null
  const selectedEndYear = endDate ? parseInt(endDate.split('-')[0]) : null

  const isStartDate = (day) => day === selectedStartDay && viewMonth === selectedStartMonth && viewYear === selectedStartYear
  const isEndDate = (day) => day === selectedEndDay && viewMonth === selectedEndMonth && viewYear === selectedEndYear

  return (
    <div className="absolute left-0 top-full z-30 mt-1 flex w-[440px] rounded-lg border border-[var(--color-border)] bg-white shadow-lg">
      {/* Calendar */}
      <div className="flex-1 border-r border-[var(--color-border)] p-4">
        <div className="mb-1 text-xs font-semibold text-[var(--color-text)]">
          {picking === 'start' ? 'Start date' : 'End date'}
        </div>
        <div className="mb-2 flex items-center justify-between">
          <button onClick={prevMonth} className="text-[var(--color-primary)] text-sm font-bold px-1">&lt;</button>
          <span className="text-sm font-semibold text-[var(--color-text)]">{MONTHS[viewMonth]} {viewYear}</span>
          <button onClick={nextMonth} className="text-[var(--color-primary)] text-sm font-bold px-1">&gt;</button>
        </div>
        <div className="grid grid-cols-7 gap-0 text-center text-[11px] text-[var(--color-muted)] mb-1">
          {DAYS.map((d, i) => <div key={`day-${d}-${i}`} className="py-0.5">{d}</div>)}
        </div>
        <div className="grid grid-cols-7 gap-[2px] text-center text-xs">
          {Array.from({ length: firstDay }).map((_, i) => <div key={`empty-${viewYear}-${viewMonth}-${i}`} className="h-8 w-8" />)}
          {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => {
            const isStart = isStartDate(day)
            const isEnd = isEndDate(day)
            const inRange = isDayInRange(day)
            const isPast = new Date(viewYear, viewMonth, day) < new Date(today.getFullYear(), today.getMonth(), today.getDate())

            let dayStyle
            if (isStart || isEnd) {
              dayStyle = 'rounded-md bg-[var(--color-primary)] text-white font-bold'
            } else if (inRange) {
              dayStyle = 'rounded-md bg-sky-100 text-[var(--color-primary)] font-medium'
            } else if (isPast) {
              dayStyle = 'text-gray-300 cursor-default'
            } else {
              dayStyle = 'rounded-md text-[var(--color-text)] hover:bg-blue-50 font-medium'
            }

            return (
              <button
                key={day}
                disabled={isPast}
                onClick={() => selectDay(day)}
                className={`h-8 w-8 mx-auto flex items-center justify-center text-xs transition-colors ${dayStyle}`}
              >
                {day}
              </button>
            )
          })}
        </div>
      </div>
      {/* Duration */}
      <div className="w-[140px] p-4">
        <div className="mb-2 text-xs font-semibold text-[var(--color-text)]">Duration</div>
        <div className="flex flex-col gap-2">
          {DURATION_OPTIONS.map((opt) => (
            <label key={opt.label} className="flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={duration === opt.value}
                onChange={() => setDuration(duration === opt.value ? '' : opt.value)}
                className="accent-[var(--color-primary)] h-4 w-4"
              />
              <span className="text-[var(--color-text)]">{opt.label}</span>
            </label>
          ))}
        </div>
      </div>
    </div>
  )
}

DateDurationDropdown.propTypes = {
  startDate: PropTypes.string,
  setStartDate: PropTypes.func.isRequired,
  endDate: PropTypes.string,
  setEndDate: PropTypes.func.isRequired,
  duration: PropTypes.string,
  setDuration: PropTypes.func.isRequired,
}

function useClickOutside(ref, handler) {
  useEffect(() => {
    function listener(e) {
      if (ref.current && !ref.current.contains(e.target)) handler()
    }
    document.addEventListener('mousedown', listener)
    return () => document.removeEventListener('mousedown', listener)
  }, [ref, handler])
}

FilterBar.propTypes = {
  destination: PropTypes.string,
  setDestination: PropTypes.func.isRequired,
  startDate: PropTypes.string,
  setStartDate: PropTypes.func.isRequired,
  endDate: PropTypes.string,
  setEndDate: PropTypes.func.isRequired,
  duration: PropTypes.string,
  setDuration: PropTypes.func.isRequired,
  adults: PropTypes.number,
  setAdults: PropTypes.func.isRequired,
  children: PropTypes.number,
  setChildren: PropTypes.func.isRequired,
  mealPlan: PropTypes.string,
  setMealPlan: PropTypes.func.isRequired,
  tourType: PropTypes.string,
  setTourType: PropTypes.func.isRequired,
  onSearch: PropTypes.func.isRequired,
}
