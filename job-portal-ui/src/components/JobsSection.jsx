import { useId, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  // eslint-disable-next-line no-unused-vars
  motion,
  AnimatePresence,
  useReducedMotion,
} from 'motion/react'
import { Briefcase, Clock, Heart, MapPin, DollarSign, Briefcase as BriefcaseIcon } from 'lucide-react'
import { useJobsData } from '../contexts/useJobsData';
import { Button, Badge, Card, CardContent } from './ui'
import CompanyLogo from './CompanyLogo'

const EASE = [0.22, 1, 0.36, 1]
// Springs are described by duration + bounce (0 = no overshoot)
const SPRING = { type: 'spring', duration: 0.4, bounce: 0.12 }
const INSTANT = { duration: 0 }

const CATEGORIES = ['All', 'Technology', 'Design', 'Marketing', 'Sales', 'Finance', 'Healthcare']
const SORTS = ['Recent', 'Popular', 'Salary', 'Remote']
const PAGE_SIZE = 6
const GRID_CLASSES = 'relative grid gap-6 md:grid-cols-2 lg:grid-cols-3'

// ============================================
// Formatting helpers
// ============================================
const currency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  notation: 'compact',
  maximumFractionDigits: 0,
})

const formatSalary = (salary) => {
  const min = Number(salary?.min)
  const max = Number(salary?.max)
  if (!Number.isFinite(min) || !Number.isFinite(max) || max <= 0) return null
  return `${currency.format(min)} – ${currency.format(max)}`
}

const relativeTime = new Intl.RelativeTimeFormat('en', { numeric: 'auto' })
const TIME_UNITS = [
  ['year', 31536000],
  ['month', 2592000],
  ['week', 604800],
  ['day', 86400],
  ['hour', 3600],
  ['minute', 60],
]

const timeAgo = (dateString) => {
  const date = new Date(dateString)
  if (Number.isNaN(date.getTime())) return ''
  const seconds = Math.round((date.getTime() - Date.now()) / 1000)
  for (const [unit, size] of TIME_UNITS) {
    if (Math.abs(seconds) >= size) return relativeTime.format(Math.round(seconds / size), unit)
  }
  return 'just now'
}

const isRemote = (job) => Boolean(job?.remote) || job?.workType === 'Remote'

// ============================================
// Category chips: the blue pill glides to the chosen chip.
// On phones the row scrolls sideways instead of wrapping.
// ============================================
const CategoryChips = ({ value, onChange, transition }) => {
  const id = useId()

  return (
    <div
      role="group"
      aria-label="Job category"
      className="-mx-6 mb-6 flex snap-x gap-2 overflow-x-auto px-6 py-1 [scrollbar-width:none] md:mx-0 md:flex-wrap md:justify-center md:overflow-visible md:px-0 [&::-webkit-scrollbar]:hidden"
    >
      {CATEGORIES.map((category) => {
        const active = category === value
        return (
          <button
            key={category}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(category)}
            className={`relative min-h-9 shrink-0 snap-start rounded-full bg-tertiary-system-fill px-4 text-subheadline font-medium transition-colors duration-150 [@media(pointer:coarse)]:min-h-11 ${
              active
                ? 'text-white'
                : 'text-secondary-label hover:bg-secondary-system-fill hover:text-label'
            }`}
          >
            {active && (
              <motion.span
                layoutId={`${id}-chip`}
                transition={transition}
                aria-hidden="true"
                style={{ borderRadius: 9999 }}
                className="absolute inset-0 bg-blue"
              />
            )}
            <span className="relative">{category}</span>
          </button>
        )
      })}
    </div>
  )
}

// ============================================
// Sort control: an iOS-style segmented control with a sliding thumb
// ============================================
const SortControl = ({ value, onChange, transition }) => {
  const id = useId()

  return (
    <div role="group" aria-label="Sort jobs" className="flex rounded-lg bg-tertiary-system-fill p-0.5">
      {SORTS.map((sort) => {
        const active = sort === value
        return (
          <button
            key={sort}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(sort)}
            className={`relative min-h-8 rounded-[calc(var(--radius-lg)-2px)] px-3.5 text-footnote font-medium transition-colors duration-150 [@media(pointer:coarse)]:min-h-10 ${
              active ? 'text-label' : 'text-secondary-label hover:text-label'
            }`}
          >
            {active && (
              <motion.span
                layoutId={`${id}-thumb`}
                transition={transition}
                aria-hidden="true"
                style={{ borderRadius: 12 }}
                className="absolute inset-0 bg-gray-2 shadow-elevation-1"
              />
            )}
            <span className="relative">{sort}</span>
          </button>
        )
      })}
    </div>
  )
}

// ============================================
// Job card using shared Card component with hover effect
// ============================================
const JobCard = ({ job, index, saved, onToggleSave, reduce }) => {
  const salary = formatSalary(job.salary)
  const skills = Array.isArray(job.skills) ? job.skills.slice(0, 3) : []
  const posted = timeAgo(job.postedDate)

  return (
    <motion.li
      layout="position"
      initial={reduce ? false : { opacity: 0, y: 20, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.96, transition: { duration: 0.15 } }}
      transition={{
        layout: reduce ? INSTANT : SPRING,
        default: { duration: 0.6, ease: EASE, delay: reduce ? 0 : (index % 3) * 0.05 },
      }}
      className="h-full"
    >
      <Link
        to={`/jobs/${job.id}`}
        className="group relative block h-full focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-link"
      >
        <Card padding="md" interactive className="h-full">
          <CardContent className="pt-0 h-full flex flex-col">
            {/* Logo, title and company */}
            <div className="flex items-start gap-3">
              <CompanyLogo name={job.company} src={job.companyLogo} size="md" />
              <div className="min-w-0 flex-1">
                <h3 className="text-title-3 text-label">
                  <span className="block truncate outline-none">{job.title}</span>
                </h3>
                <p className="mt-0.5 truncate text-callout text-secondary-label">{job.company}</p>
              </div>
              {isRemote(job) && <Badge variant="success" size="sm">Remote</Badge>}
            </div>

            {/* Location and job type */}
            {(job.location || job.jobType) && (
              <ul className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-footnote text-secondary-label">
                {job.location && (
                  <li className="flex items-center gap-1.5">
                    <MapPin className="size-4" aria-hidden="true" />
                    {job.location}
                  </li>
                )}
                {job.jobType && (
                  <li className="flex items-center gap-1.5">
                    <BriefcaseIcon className="size-4" aria-hidden="true" />
                    {job.jobType}
                  </li>
                )}
              </ul>
            )}

            {salary && (
              <p className="mt-4 text-title-3 tabular-nums text-label flex items-center gap-1.5">
                <DollarSign className="size-5" aria-hidden="true" />
                {salary}
              </p>
            )}

            {skills.length > 0 && (
              <ul aria-label="Skills" className="mt-4 flex flex-wrap gap-1.5">
                {skills.map((skill) => (
                  <li key={skill}>
                    <Badge variant="outline" size="sm">{skill}</Badge>
                  </li>
                ))}
              </ul>
            )}

            {/* Footer sits above the stretched link so its buttons stay clickable */}
            <div className="relative z-10 mt-auto flex items-center justify-between gap-2 border-t border-separator pt-4">
              {posted && (
                <time dateTime={new Date(job.postedDate).toISOString()} className="text-caption-1 text-secondary-label">
                  {posted}
                </time>
              )}
              <div className="ml-auto flex gap-2">
                <Button
                  variant="galaxy"
                  size="sm"
                  aria-pressed={saved}
                  aria-label={`${saved ? 'Unsave' : 'Save'} ${job.title}`}
                  onClick={(e) => { e.preventDefault(); onToggleSave(job.id); }}
                >
                  {/* The heart pops when you save */}
                  <motion.span
                    className="grid place-items-center"
                    animate={reduce ? undefined : { scale: saved ? [1, 1.3, 1] : 1 }}
                    transition={{ duration: 0.3 }}
                  >
                    <Heart className={`size-4 ${saved ? 'fill-pink text-pink' : ''}`} aria-hidden="true" />
                  </motion.span>
                  {saved ? 'Saved' : 'Save'}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </Link>
    </motion.li>
  )
}

const JobCardSkeleton = () => (
  <Card padding="lg" className="min-h-[320px] animate-pulse" aria-hidden="true">
    <CardContent className="space-y-4">
      <div className="size-12 rounded-[22%] bg-secondary-system-fill" />
      <div className="h-6 w-3/4 rounded-full bg-secondary-system-fill" />
      <div className="h-4 w-1/2 rounded-full bg-secondary-system-fill" />
      <div className="h-4 w-1/3 rounded-full bg-secondary-system-fill" />
      <div className="h-8 w-full rounded-lg bg-secondary-system-fill" />
    </CardContent>
  </Card>
)

// ============================================
// Section
// ============================================
const JobsSection = () => {
  const [activeCategory, setActiveCategory] = useState('All')
  const [activeFilter, setActiveFilter] = useState('Recent')
  const [displayCount, setDisplayCount] = useState(PAGE_SIZE)
  const [savedIds, setSavedIds] = useState(() => new Set())
  const reduce = useReducedMotion()
  // `error` and `refetch` are optional: if the context doesn't expose them,
  // they're undefined and the error state simply never shows.
  const { jobs, loading, error, refetch } = useJobsData()

  const transition = reduce ? INSTANT : SPRING

  const filteredJobs = useMemo(() => {
    let filtered = Array.isArray(jobs) ? jobs.filter(Boolean) : []

    if (activeCategory !== 'All') {
      filtered = filtered.filter((job) => job.category === activeCategory)
    }

    switch (activeFilter) {
      case 'Recent':
        filtered = [...filtered].sort(
          (a, b) => (new Date(b.postedDate).getTime() || 0) - (new Date(a.postedDate).getTime() || 0)
        )
        break
      case 'Popular':
        filtered = [...filtered].sort(
          (a, b) => (Number(b.applicationsCount) || 0) - (Number(a.applicationsCount) || 0)
        )
        break
      case 'Salary':
        filtered = [...filtered].sort(
          (a, b) => (Number(b.salary?.max) || 0) - (Number(a.salary?.max) || 0)
        )
        break
      case 'Remote':
        filtered = filtered.filter(isRemote)
        break
      default:
        break
    }

    return filtered
  }, [jobs, activeCategory, activeFilter])

  const displayedJobs = filteredJobs.slice(0, displayCount)

  const selectCategory = (category) => {
    setActiveCategory(category)
    setDisplayCount(PAGE_SIZE)
  }
  const selectFilter = (filter) => {
    setActiveFilter(filter)
    setDisplayCount(PAGE_SIZE)
  }
  const resetFilters = () => {
    setActiveCategory('All')
    setActiveFilter('Recent')
    setDisplayCount(PAGE_SIZE)
  }
  const loadMoreJobs = () => setDisplayCount((prev) => Math.min(prev + PAGE_SIZE, filteredJobs.length))

  // Local only for now: connect this to the save API in JobContext when ready
  const toggleSave = (id) =>
    setSavedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })

  const header = (
    <motion.div
      className="mb-12 text-center"
      initial={reduce ? false : { opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.5 }}
      transition={{ duration: 0.7, ease: EASE }}
    >
      <span className="mb-6 inline-flex items-center gap-2 rounded-full bg-system-fill px-3 py-1 text-caption-1 font-medium text-secondary-label">
        <Briefcase className="size-4" aria-hidden="true" />
        Premium job opportunities
      </span>
      <h2 className="mb-4 text-headline text-label">Featured Jobs</h2>
      <p className="mx-auto max-w-2xl text-body text-secondary-label">
        Discover your next career opportunity from our curated list of premium job postings from top companies worldwide
      </p>
    </motion.div>
  )

  // No solid background on either section: a bg-system (#000) would paint
  // over the body gradient.
  if (loading) {
    return (
      <section className="py-16" aria-busy="true">
        <div className="mx-auto max-w-7xl px-6">
          {header}
          <p className="sr-only" role="status">Loading jobs…</p>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <JobCardSkeleton key={i} />
            ))}
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="py-16">
      <div className="mx-auto max-w-7xl px-6">
        {header}

        {error && filteredJobs.length === 0 ? (
          <div role="alert" className="continuous-corners mx-auto max-w-md rounded-xl bg-secondary-system p-8 text-center">
            <p className="text-body-emphasized text-label">Couldn't load jobs</p>
            <p className="mt-1 text-subheadline text-secondary-label">Check your connection and try again.</p>
            {typeof refetch === 'function' && (
              <Button variant="tinted" className="mt-4" onClick={refetch}>Try again</Button>
            )}
          </div>
        ) : (
          <>
            <CategoryChips value={activeCategory} onChange={selectCategory} transition={transition} />

            {/* Count on the left, sort control on the right */}
            <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-footnote text-secondary-label" role="status" aria-live="polite">
                Showing {displayedJobs.length} of {filteredJobs.length} jobs
              </p>
              <SortControl value={activeFilter} onChange={selectFilter} transition={transition} />
            </div>

            {filteredJobs.length === 0 ? (
              <div className="continuous-corners rounded-xl bg-secondary-system p-12 text-center">
                <p className="text-body-emphasized text-label">No jobs match these filters</p>
                <p className="mt-1 text-subheadline text-secondary-label">Try a different category or sort.</p>
                <Button variant="tinted" className="mt-4" onClick={resetFilters}>Show all jobs</Button>
              </div>
            ) : (
              <ul className={`${GRID_CLASSES} list-none`}>
                <AnimatePresence mode="popLayout">
                  {displayedJobs.map((job, index) => (
                    <JobCard
                      key={job.id}
                      job={job}
                      index={index}
                      saved={savedIds.has(job.id)}
                      onToggleSave={toggleSave}
                      reduce={reduce}
                    />
                  ))}
                </AnimatePresence>
              </ul>
            )}

            {displayCount < filteredJobs.length && (
              <div className="mt-12 text-center">
                <Button variant="secondary" onClick={loadMoreJobs} className="gap-2">
                  Load more jobs
                  <span className="rounded-full bg-system-fill px-2 py-0.5 text-caption-1 font-medium tabular-nums text-secondary-label">
                    {filteredJobs.length - displayCount} remaining
                  </span>
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  )
}

export default JobsSection