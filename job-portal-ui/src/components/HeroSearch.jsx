import { useId, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  // eslint-disable-next-line no-unused-vars
  motion,
  AnimatePresence,
  useReducedMotion,
} from 'motion/react'
import { Briefcase, MapPin, Search, X } from 'lucide-react'

// Apple-style springs are described by duration + bounce.
// bounce 0 = no overshoot; a little bounce reads as "alive" without wobbling.
const SPRING = { type: 'spring', duration: 0.4, bounce: 0.12 }
const ENTRANCE = { type: 'spring', duration: 0.8, bounce: 0.15, delay: 0.6 }
const INSTANT = { duration: 0 }

// ============================================
// One field: icon, small label, input, clear button.
// The whole row is the tap target, like a native text field.
// ============================================
const SearchField = ({
  id,
  label,
  // eslint-disable-next-line no-unused-vars
  icon: Icon,
  value,
  onChange,
  onClear,
  active,
  onActivate,
  onDeactivate,
  highlightId,
  transition,
  ...inputProps
}) => {
  const inputRef = useRef(null)

  const clear = () => {
    onClear()
    inputRef.current?.focus()
  }

  return (
    <div
      onClick={() => inputRef.current?.focus()}
      className="continuous-corners relative flex min-h-16 flex-1 cursor-text items-center gap-3 rounded-xl px-4 py-2 transition-colors duration-150 hover:bg-quaternary-system-fill"
    >
      {/* One highlight that glides between the two fields (shared layout) */}
      {active && (
        <motion.span
          layoutId={highlightId}
          transition={transition}
          aria-hidden="true"
          style={{ borderRadius: 20 }}
          className="continuous-corners absolute inset-0 bg-tertiary-system-fill"
        />
      )}

      <Icon className="relative size-5 shrink-0 text-secondary-label" aria-hidden="true" />

      <div className="relative flex min-w-0 flex-1 flex-col">
        <label htmlFor={id} className="text-caption-1 font-medium text-secondary-label">
          {label}
        </label>
        <input
          ref={inputRef}
          id={id}
          data-search-field=""
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={onActivate}
          onBlur={(e) => {
            // Moving to the other field keeps the highlight alive so it can glide
            if (!e.relatedTarget?.dataset?.searchField) onDeactivate()
          }}
          onKeyDown={(e) => {
            if (e.key === 'Escape' && value) {
              e.preventDefault()
              clear()
            }
          }}
          spellCheck={false}
          className="w-full min-w-0 bg-transparent p-0 text-body text-label outline-none placeholder:text-secondary-label"
          {...inputProps}
        />
      </div>

      <AnimatePresence initial={false}>
        {value && (
          <motion.button
            type="button"
            tabIndex={-1}
            aria-label={`Clear ${label.toLowerCase()}`}
            onClick={(e) => {
              e.stopPropagation()
              clear()
            }}
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.6, transition: { duration: 0.1 } }}
            transition={transition}
            // 24px circle, with an invisible ring that grows the hit area to 44px
            className="relative grid size-6 shrink-0 place-items-center rounded-full bg-secondary-system-fill text-secondary-label transition-colors duration-150 after:absolute after:-inset-2.5 hover:bg-system-fill hover:text-label"
          >
            <X className="size-3.5" strokeWidth={2.5} aria-hidden="true" />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  )
}

// ============================================
// Search bar
// ============================================
const HeroSearch = () => {
  const navigate = useNavigate()
  const reduce = useReducedMotion()
  const highlightId = useId()
  const [query, setQuery] = useState('')
  const [location, setLocation] = useState('')
  const [active, setActive] = useState(null) // 'query' | 'location' | null

  const transition = reduce ? INSTANT : SPRING

  const handleSubmit = (e) => {
    e.preventDefault()
    const params = new URLSearchParams()
    if (query.trim()) params.set('search', query.trim())
    if (location.trim()) params.set('location', location.trim())
    const qs = params.toString()
    navigate(qs ? `/jobs?${qs}` : '/jobs')
  }

  return (
    <motion.form
      role="search"
      aria-label="Search jobs"
      onSubmit={handleSubmit}
      initial={reduce ? false : { opacity: 0, y: 24, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={reduce ? INSTANT : ENTRANCE}
      // Outer radius 28px minus 8px padding = 20px inside (concentric corners)
      className="continuous-corners material-thin mx-auto mb-16 flex max-w-5xl flex-col rounded-2xl p-2 shadow-elevation-3 ring-1 ring-white/10 ring-inset transition-shadow duration-200 has-[input:focus]:ring-2 has-[input:focus]:ring-blue/70 lg:flex-row lg:items-stretch"
    >
      <SearchField
        id="hero-search-query"
        label="Job title"
        icon={Briefcase}
        placeholder="Title, skill, or company"
        value={query}
        onChange={setQuery}
        onClear={() => setQuery('')}
        active={active === 'query'}
        onActivate={() => setActive('query')}
        onDeactivate={() => setActive(null)}
        highlightId={highlightId}
        transition={transition}
        inputMode="search"
        enterKeyHint="search"
        autoComplete="off"
        autoCapitalize="off"
      />

      {/* Hairline divider; fades while a field is highlighted */}
      <div
        aria-hidden="true"
        className={`mx-4 h-px bg-separator transition-opacity duration-150 lg:mx-0 lg:my-3 lg:h-auto lg:w-px ${
          active ? 'opacity-0' : 'opacity-100'
        }`}
      />

      <SearchField
        id="hero-search-location"
        label="Location"
        icon={MapPin}
        placeholder="City, state, or country"
        value={location}
        onChange={setLocation}
        onClear={() => setLocation('')}
        active={active === 'location'}
        onActivate={() => setActive('location')}
        onDeactivate={() => setActive(null)}
        highlightId={highlightId}
        transition={transition}
        inputMode="search"
        enterKeyHint="search"
        autoComplete="off"
        autoCapitalize="words"
      />

      <motion.button
        type="submit"
        whileTap={reduce ? undefined : { scale: 0.97 }}
        transition={transition}
        className="continuous-corners mt-2 flex min-h-16 items-center justify-center gap-2 rounded-xl bg-blue px-8 text-body-emphasized text-label transition-colors duration-150 hover:bg-link-hover lg:mt-0 lg:ml-2 lg:min-w-44"
      >
        <Search className="size-5" strokeWidth={2.25} aria-hidden="true" />
        Search jobs
      </motion.button>
    </motion.form>
  )
}

export default HeroSearch
