import { Fragment, useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  AnimatePresence,
  // eslint-disable-next-line no-unused-vars
  motion,
  useReducedMotion,
} from 'motion/react'
import { Building2, ChevronRight } from 'lucide-react'
import { useCompanies } from '../contexts/useCompanies';
import { useJobsData } from '../contexts/useJobsData';
import { Button, Badge, Card, CardContent } from './ui'
import CompanyLogo from './CompanyLogo'

const EASE = [0.22, 1, 0.36, 1] // fast start, long soft landing
// Hover lift and press use a quick spring with a hint of overshoot
const SPRING = { type: 'spring', duration: 0.35, bounce: 0.15 }
const MAX_COMPANIES = 8
const GRID_CLASSES = 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6'

const toSlug = (name) =>
  String(name ?? '')
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '')

const normalize = (value) => String(value ?? '').trim().toLowerCase()

// ============================================
// Heading: each word rises out of a clipped mask
// ============================================
const wordVariants = {
  hidden: { y: '110%' },
  show: (i) => ({
    y: '0%',
    transition: { duration: 0.75, delay: 0.1 + i * 0.08, ease: EASE },
  }),
}

const RevealHeading = ({ children: text, className, reduce }) => {
  if (reduce) return <h2 className={className}>{text}</h2>

  const words = text.split(' ')

  return (
    <h2 className={className} aria-label={text}>
      {words.map((word, i) => (
        <Fragment key={i}>
          <span
            aria-hidden="true"
            className="inline-block overflow-hidden align-top py-[0.1em] -my-[0.1em]"
          >
            <motion.span className="inline-block" variants={wordVariants} custom={i}>
              {word}
            </motion.span>
          </span>
          {i < words.length - 1 && ' '}
        </Fragment>
      ))}
    </h2>
  )
}

// ============================================
// Skeleton card: same footprint as a real card, so nothing jumps
// ============================================
const CardSkeleton = () => (
  <Card padding="lg" className="h-full min-h-[26rem] animate-pulse">
    <CardContent className="pt-0 flex flex-col items-center">
      <div className="mb-5 size-16 rounded-[22%] bg-secondary-system-fill" />
      <div className="mb-3 h-5 w-2/3 rounded-full bg-secondary-system-fill" />
      <div className="mb-6 h-4 w-1/3 rounded-full bg-secondary-system-fill" />
      <div className="mb-8 h-4 w-1/2 rounded-full bg-secondary-system-fill" />
      <div className="grid w-full grid-cols-2 gap-4">
        {[0, 1, 2, 3].map((_, i) => (
          <div key={i} className="h-9 rounded-lg bg-secondary-system-fill" />
        ))}
      </div>
    </CardContent>
  </Card>
)

// ============================================
// Company card using shared Card component with hover effect
// ============================================
const CompanyCard = ({ company, jobCount, jobsLoading, reduce }) => {
  const rating = Number(company.rating) || 0
  const employees = Number(company.employees) || 0
  const locations = Array.isArray(company.locations) ? company.locations : []
  const compact = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 })

  const cardVariants = {
    initial: reduce ? { opacity: 1 } : { opacity: 0, y: 36, scale: 0.96 },
    animate: (i) => ({
      opacity: 1,
      y: 0,
      scale: 1,
      transition: { duration: 0.7, delay: (i % 4) * 0.08, ease: EASE },
    }),
  }

  return (
    <motion.li
      custom={0}
      variants={cardVariants}
      initial="initial"
      whileInView="animate"
      viewport={{ once: true, amount: 0.2 }}
    >
      <Link to={`/companies/${toSlug(company.name)}`} className="block h-full">
        <Card padding="lg" interactive className="h-full min-h-[26rem]">
          <CardContent className="pt-0 h-full flex flex-col">
            <div className="mb-5 flex justify-center">
              <CompanyLogo name={company.name} src={company.logo} size="lg" />
            </div>

            <h3 className="mb-1 line-clamp-1 text-title-3 text-label">{company.name}</h3>

            {company.industry && (
              <p className="text-subheadline text-secondary-label">{company.industry}</p>
            )}

            {rating > 0 && (
              <div className="mt-4 flex items-center justify-center gap-2">
                <span className="text-warning" aria-hidden="true">★★★★★</span>
                <span className="text-footnote font-medium tabular-nums text-label">
                  {rating.toFixed(1)}
                </span>
              </div>
            )}

            {/* Stats: a compact 2-column grid */}
            <dl className="mt-6 grid grid-cols-2 gap-x-4 gap-y-4 border-t border-separator pt-6">
              <div className="flex flex-col-reverse gap-0.5">
                <dt className="text-caption-1 text-secondary-label">Open jobs</dt>
                <dd className="text-body-emphasized tabular-nums text-label">
                  {jobsLoading ? '–' : jobCount}
                </dd>
              </div>
              {employees > 0 && (
                <div className="flex flex-col-reverse gap-0.5">
                  <dt className="text-caption-1 text-secondary-label">Employees</dt>
                  <dd className="text-body-emphasized tabular-nums text-label">{compact.format(employees)}</dd>
                </div>
              )}
              {company.size && (
                <div className="flex flex-col-reverse gap-0.5">
                  <dt className="text-caption-1 text-secondary-label">Size</dt>
                  <dd className="text-body-emphasized tabular-nums text-label">{company.size}</dd>
                </div>
              )}
              {company.founded && (
                <div className="flex flex-col-reverse gap-0.5">
                  <dt className="text-caption-1 text-secondary-label">Founded</dt>
                  <dd className="text-body-emphasized tabular-nums text-label">{company.founded}</dd>
                </div>
              )}
            </dl>

            {locations.length > 0 && (
              <ul aria-label="Locations" className="mt-6 flex flex-wrap justify-center gap-1.5">
                {locations.slice(0, 3).map((location, idx) => (
                  <li key={idx}>
                    <Badge variant="outline" size="sm">{location}</Badge>
                  </li>
                ))}
                {locations.length > 3 && (
                  <li>
                    <Badge variant="outline" size="sm">+{locations.length - 3} more</Badge>
                  </li>
                )}
              </ul>
            )}

            {/* CTA */}
            <div className="mt-auto pt-6">
              <span className="inline-flex items-center justify-center gap-1 text-subheadline font-medium text-link">
                View company
                <ChevronRight
                  className="size-4 transition-transform duration-200 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </span>
            </div>
          </CardContent>
        </Card>
      </Link>
    </motion.li>
  )
}

// ============================================
// Section
// ============================================
const CompaniesSection = () => {
  const reduce = useReducedMotion()
  // `error` and `refetch` are optional: if the context doesn't expose them,
  // they're undefined and the error state simply never shows.
  const { companies, loading, error, refetch } = useCompanies()
  const { jobs, loading: jobsLoading } = useJobsData()

  // Count jobs per company once, instead of filtering the whole list per card
  const jobCounts = useMemo(() => {
    const counts = new Map()
    if (Array.isArray(jobs)) {
      for (const job of jobs) {
        const key = normalize(job?.company)
        if (key) counts.set(key, (counts.get(key) ?? 0) + 1)
      }
    }
    return counts
  }, [jobs])

  const featured = useMemo(
    () =>
      (Array.isArray(companies) ? companies : [])
        .filter((company) => company && company.name)
        .slice(0, MAX_COMPANIES),
    [companies]
  )

  const total = Array.isArray(companies) ? companies.length : 0

  // Animation variants (collapse to plain opacity when reduced motion is on)
  const fadeUp = {
    hidden: reduce ? { opacity: 1 } : { opacity: 0, y: 12 },
    show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } },
  }
  const paragraph = {
    hidden: reduce ? { opacity: 1 } : { opacity: 0, y: 12 },
    show: { opacity: 1, y: 0, transition: { duration: 0.7, delay: 0.45, ease: EASE } },
  }

  return (
    // No solid background here: a bg-system (#000) would paint over the body gradient
    <section className="py-16">
      <div className="max-w-7xl mx-auto px-6">
        {/* Header: badge, then heading words, then paragraph */}
        <motion.div
          className="text-center mb-12"
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.5 }}
        >
          <motion.span
            variants={fadeUp}
            className="mb-6 inline-flex items-center gap-2 rounded-full bg-system-fill px-3 py-1 text-caption-1 font-medium text-secondary-label"
          >
            <Building2 className="size-4" aria-hidden="true" />
            Industry leaders
          </motion.span>

          <RevealHeading className="mb-4 text-headline text-label" reduce={reduce}>
            Top Companies Hiring
          </RevealHeading>

          <motion.p
            variants={paragraph}
            className="text-body text-secondary-label max-w-2xl mx-auto"
          >
            Join the world's most innovative companies and accelerate your career growth with these industry leaders
          </motion.p>
        </motion.div>

        {/* Content: skeleton -> cards, with a quick fade so the swap doesn't blink */}
        <AnimatePresence mode="wait">
          {loading ? (
            <motion.div
              key="skeleton"
              className={GRID_CLASSES}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              <p className="sr-only" role="status">Loading companies…</p>
              {Array.from({ length: MAX_COMPANIES }, (_, i) => (
                <div key={i} className={i >= 4 ? 'hidden lg:block' : ''}>
                  <CardSkeleton />
                </div>
              ))}
            </motion.div>
          ) : error && featured.length === 0 ? (
            <motion.div
              key="error"
              role="alert"
              initial={reduce ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="continuous-corners mx-auto max-w-md rounded-xl bg-secondary-system p-8 text-center"
            >
              <p className="text-body-emphasized text-label">Couldn't load companies</p>
              <p className="mt-1 text-subheadline text-secondary-label">
                Check your connection and try again.
              </p>
              {typeof refetch === 'function' && (
                <Button variant="tinted" className="mt-4" onClick={refetch}>
                  Try again
                </Button>
              )}
            </motion.div>
          ) : featured.length > 0 ? (
            <ul key="grid" className={`${GRID_CLASSES} list-none`}>
              {featured.map((company) => (
                <CompanyCard
                  key={company.id ?? company.name}
                  company={company}
                  jobCount={jobCounts.get(normalize(company.name)) ?? 0}
                  jobsLoading={Boolean(jobsLoading)}
                  reduce={reduce}
                />
              ))}
            </ul>
          ) : (
            <motion.p key="empty" className="py-12 text-center text-secondary-label">
              No companies to show yet. Check back soon.
            </motion.p>
          )}
        </AnimatePresence>

        {total > 0 && (
          <div className="mt-12 text-center text-white">
            {/* A real link, not a button that navigates */}
            <Button as={Link} to="/companies" className="gap-2" variant="galaxy">
              View all companies
              <span className="rounded-full bg-white/20 px-2 py-0.5 text-caption-1 font-medium tabular-nums">
                {total}
              </span>
              <ChevronRight className="size-4" aria-hidden="true" />
            </Button>
          </div>
        )}
      </div>
    </section>
  )
}

export default CompaniesSection