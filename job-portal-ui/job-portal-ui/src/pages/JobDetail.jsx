import { useState, useEffect, useMemo, useRef, useCallback } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useJobs } from '../context/JobContext'
import { useJobsData } from '../contexts/JobsDataContext' // VERIFY: 'context' vs 'contexts' - make sure this folder name is correct
import { useAuth } from '../context/AuthContext'
import ConfirmationModal from '../components/ConfirmationModal'

const DESCRIPTION_CLAMP_LENGTH = 400

// Single source of truth for redirect paths (verify against your <Routes>)
const ROUTES = {
  login: '/login',
  profile: '/profile',
}

// FIX: Logo used to be defined inside JobDetail, which created a brand new component
// type on every render (img remounted/flickered and onError could re-trigger).
// It now lives outside the component and receives everything via props.
const Logo = ({ src, company, size, failed, onFail }) =>
  src && !failed ? (
    <img
      src={src}
      alt={`${company} logo`}
      className={`${size} object-contain`}
      onError={onFail}
    />
  ) : (
    <div className={`${size} flex items-center justify-center text-3xl font-bold text-primary-600 dark:text-primary-400`}>
      {company.charAt(0)}
    </div>
  )

const JobDetail = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [showFullDescription, setShowFullDescription] = useState(false)
  const [notification, setNotification] = useState(null)
  const [showApplyModal, setShowApplyModal] = useState(false)
  const [showWithdrawModal, setShowWithdrawModal] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [isApplying, setIsApplying] = useState(false)
  const [isWithdrawing, setIsWithdrawing] = useState(false)
  const [logoFailed, setLogoFailed] = useState(false)

  // FIX: separate timers. Before, showNotification cleared ALL timers, which could
  // cancel a pending redirect, and the unmount cleanup captured a stale array.
  const notifTimer = useRef(null)
  const redirectTimer = useRef(null)

  const { applyForJob, saveJob, unsaveJob, isJobApplied, isJobSaved, withdrawApplication, getJobByIdSync } = useJobs()
  const { jobs: apiJobs, getJobById, loading } = useJobsData()
  const { user, isAuthenticated, isJobSeeker, isEmployer } = useAuth()

  // Derived, not stored in state (no effect loop, no stale job on id change)
  const job = useMemo(() => {
    const found = getJobById?.(id) || getJobByIdSync?.(id, apiJobs)
    return found || null
  }, [id, getJobById, getJobByIdSync, apiJobs])

  const jobPath = `/jobs/${id}`

  // Reset per-job UI state and scroll to top when navigating between jobs
  useEffect(() => {
    setShowFullDescription(false)
    setLogoFailed(false)
    window.scrollTo(0, 0)
  }, [id])

  // FIX: read .current at cleanup time so we clear the timers that actually exist
  useEffect(() => {
    return () => {
      clearTimeout(notifTimer.current)
      clearTimeout(redirectTimer.current)
    }
  }, [])

  const showNotification = useCallback((message, type = 'success') => {
    setNotification({ message, type })
    clearTimeout(notifTimer.current) // only the previous toast timer
    notifTimer.current = setTimeout(() => setNotification(null), 3000)
  }, [])

  // Redirect to profile and remember where to come back to
  const goToProfile = useCallback(
    (delay) => {
      clearTimeout(redirectTimer.current)
      redirectTimer.current = setTimeout(
        () => navigate(ROUTES.profile, { state: { from: { pathname: jobPath } } }),
        delay
      )
    },
    [navigate, jobPath]
  )

  const redirectToLogin = () =>
    navigate(ROUTES.login, { state: { from: { pathname: jobPath } } })

  const profileIncomplete = isAuthenticated && isJobSeeker && !user?.profileComplete

  const handleApply = () => {
    if (!isAuthenticated) {
      redirectToLogin()
      return
    }

    if (!isJobSeeker) {
      showNotification('Only job seekers can apply for jobs', 'error')
      return
    }

    if (profileIncomplete) {
      showNotification('Please complete your profile before applying', 'error')
      goToProfile(1500)
      return
    }

    setShowApplyModal(true)
  }

  const confirmApply = async () => {
    if (isApplying) return // FIX: double-click guard
    setIsApplying(true)
    setShowApplyModal(false)
    try {
      const result = await applyForJob(job)
      if (result?.success) {
        showNotification(result.message || 'Application submitted', 'success')
      } else {
        showNotification(result?.error || 'Could not submit your application', 'error')
        if (result?.requiresProfile) goToProfile(2000)
      }
    } catch {
      showNotification('Something went wrong. Please try again.', 'error')
    } finally {
      setIsApplying(false)
    }
  }

  const handleSave = async () => {
    if (isSaving) return
    if (!isAuthenticated) {
      redirectToLogin()
      return
    }

    if (!isJobSeeker) {
      showNotification('Only job seekers can save jobs', 'error')
      return
    }

    setIsSaving(true)
    try {
      const result = isJobSaved(job.id) ? await unsaveJob(job.id) : await saveJob(job)
      if (result?.success) {
        showNotification(result.message || 'Saved jobs updated', 'success')
      } else {
        showNotification(result?.error || 'Could not update saved jobs', 'error')
      }
    } catch {
      showNotification('Something went wrong. Please try again.', 'error')
    } finally {
      setIsSaving(false)
    }
  }

  const handleWithdraw = () => {
    if (!isAuthenticated || !isJobSeeker) return
    setShowWithdrawModal(true)
  }

  const confirmWithdraw = async () => {
    if (isWithdrawing) return // FIX: double-click guard
    setIsWithdrawing(true)
    setShowWithdrawModal(false)
    try {
      const result = await withdrawApplication(job.id)
      if (result?.success) {
        showNotification(result.message || 'Application withdrawn', 'success')
      } else {
        showNotification(result?.error || 'Could not withdraw your application', 'error')
      }
    } catch {
      showNotification('Something went wrong. Please try again.', 'error')
    } finally {
      setIsWithdrawing(false)
    }
  }

  const shareUrl = typeof window !== 'undefined' ? window.location.href : ''
  const openShare = (url) => window.open(url, '_blank', 'noopener,noreferrer')
  const shareLinkedIn = () =>
    openShare(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`)
  const shareTwitter = () =>
    openShare(
      `https://twitter.com/intent/tweet?text=${encodeURIComponent(`${job.title} at ${job.company || 'a company'}`)}&url=${encodeURIComponent(shareUrl)}`
    )
  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl)
      showNotification('Link copied to clipboard', 'success')
    } catch {
      showNotification('Could not copy the link', 'error')
    }
  }

  const formatSalary = (salary) => {
    const min = Number(salary?.min)
    const max = Number(salary?.max)
    if (!Number.isFinite(min) || !Number.isFinite(max) || (!min && !max)) return 'Salary not disclosed'
    return `$${Math.round(min / 1000)}k - $${Math.round(max / 1000)}k`
  }

  const getTimeAgo = (dateString) => {
    const date = new Date(dateString)
    if (Number.isNaN(date.getTime())) return 'recently'
    const diffInHours = Math.max(0, Math.floor((Date.now() - date.getTime()) / (1000 * 60 * 60)))
    if (diffInHours < 1) return 'just now'
    if (diffInHours < 24) return `${diffInHours}h ago`
    const diffInDays = Math.floor(diffInHours / 24)
    if (diffInDays < 30) return `${diffInDays}d ago`
    const diffInMonths = Math.floor(diffInDays / 30)
    return `${diffInMonths}mo ago`
  }

  const companySlug = (name = '') =>
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')

  if (!job && loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100 dark:from-gray-950 dark:via-gray-900 dark:to-gray-800 pt-20 flex items-center justify-center">
        <p className="text-gray-600 dark:text-gray-400" role="status">Loading job...</p>
      </div>
    )
  }

  if (!job) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100 dark:from-gray-950 dark:via-gray-900 dark:to-gray-800 pt-20 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Job Not Found</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">The job you're looking for doesn't exist.</p>
          <Link
            to="/jobs"
            className="inline-flex items-center px-6 py-3 bg-primary-600 text-white rounded-xl font-semibold hover:bg-primary-700 transition-colors"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to Jobs
          </Link>
        </div>
      </div>
    )
  }

  // Guard every field the render path touches
  const company = job.company || 'Company'
  const requirements = Array.isArray(job.requirements) ? job.requirements : []
  const benefits = Array.isArray(job.benefits) ? job.benefits : []
  const description = job.description || 'No description provided.'
  const isLongDescription = description.length > DESCRIPTION_CLAMP_LENGTH
  const applied = isJobApplied(job.id)
  const saved = isJobSaved(job.id)
  const applyDisabled = (isAuthenticated && !isJobSeeker) || isApplying

  const logoProps = {
    src: job.companyLogo,
    company,
    failed: logoFailed,
    onFail: () => setLogoFailed(true),
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100 dark:from-gray-950 dark:via-gray-900 dark:to-gray-800 pt-20">
      {/* Notification toast */}
      {notification && (
        <div
          role="alert"
          className={`fixed top-24 right-4 z-50 max-w-sm p-4 rounded-xl border shadow-lg ${
            notification.type === 'success'
              ? 'bg-green-50 border-green-200 text-green-800 dark:bg-green-900/80 dark:border-green-800 dark:text-green-200'
              : 'bg-red-50 border-red-200 text-red-800 dark:bg-red-900/80 dark:border-red-800 dark:text-red-200'
          }`}
        >
          <div className="flex items-center">
            <svg className="w-5 h-5 mr-2 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {notification.type === 'success' ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L12.732 4.5c-.77-.833-2.186-.833-2.954 0L2.857 16.5c-.77.833.192 2.5 1.732 2.5z" />
              )}
            </svg>
            {notification.message}
          </div>
        </div>
      )}

      {/* Hero Section */}
      <div className="relative bg-gradient-to-br from-primary-50 via-purple-50 to-blue-50 dark:from-gray-900 dark:via-purple-950/20 dark:to-blue-950/20 py-16">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-primary-400 to-purple-600 rounded-full opacity-10 blur-3xl"></div>
          <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-gradient-to-tr from-blue-400 to-purple-600 rounded-full opacity-10 blur-3xl"></div>
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Breadcrumb */}
          <nav className="mb-8" aria-label="Breadcrumb">
            <div className="flex items-center space-x-2 text-sm">
              <Link to="/" className="text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300">
                Home
              </Link>
              <span className="text-gray-400">/</span>
              <Link to="/jobs" className="text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300">
                Jobs
              </Link>
              <span className="text-gray-400">/</span>
              <span className="text-gray-600 dark:text-gray-400">{job.title}</span>
            </div>
          </nav>

          <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl border-2 border-gray-200 dark:border-gray-700 p-8">
            <div className="flex flex-col lg:flex-row lg:items-start justify-between mb-8">
              <div className="flex-1">
                <div className="flex items-center space-x-6 mb-6">
                  <div className="p-4 bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-700 dark:to-gray-800 rounded-3xl w-24 h-24 flex items-center justify-center flex-shrink-0">
                    <Logo {...logoProps} size="w-16 h-16" />
                  </div>
                  <div>
                    <h1 className="text-3xl md:text-4xl font-black text-gray-900 dark:text-white mb-2">
                      {job.title}
                    </h1>
                    <div className="flex flex-wrap items-center text-gray-600 dark:text-gray-400 gap-x-4 gap-y-2 mb-4">
                      <span className="text-xl font-bold text-primary-600 dark:text-primary-400">{company}</span>
                      {job.location && (
                        <>
                          <span>•</span>
                          <span className="flex items-center">
                            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                            {job.location}
                          </span>
                        </>
                      )}
                      {job.jobType && (
                        <>
                          <span>•</span>
                          <span>{job.jobType}</span>
                        </>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-2 mb-4">
                      {job.workType && (
                        <span className={`px-4 py-2 rounded-full text-sm font-semibold ${
                          job.workType === 'Remote'
                            ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300'
                            : job.workType === 'Hybrid'
                            ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300'
                            : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
                        }`}>
                          {job.workType}
                        </span>
                      )}
                      {job.category && (
                        <span className="bg-primary-100 text-primary-800 dark:bg-primary-900/30 dark:text-primary-300 px-4 py-2 rounded-full text-sm font-semibold">
                          {job.category}
                        </span>
                      )}
                      {job.experienceLevel && (
                        <span className="bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300 px-4 py-2 rounded-full text-sm font-semibold">
                          {job.experienceLevel}
                        </span>
                      )}
                      {job.featured && (
                        <span className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300 px-4 py-2 rounded-full text-sm font-semibold">
                          ⭐ Featured
                        </span>
                      )}
                      {job.urgent && (
                        <span className="bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300 px-4 py-2 rounded-full text-sm font-semibold">
                          🔥 Urgent
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="lg:ml-8 text-center lg:text-right">
                <div className="text-3xl font-black bg-gradient-to-r from-primary-600 to-purple-600 bg-clip-text text-transparent mb-2">
                  {formatSalary(job.salary)}
                </div>
                <div className="text-sm text-gray-500 dark:text-gray-400 mb-6">
                  Posted {getTimeAgo(job.postedDate)} • {job.applicationsCount ?? 0} applicants
                </div>

                <div className="flex flex-col sm:flex-row lg:flex-col gap-3">
                  {!isEmployer && (
                    <>
                      {applied ? (
                        <button
                          onClick={handleWithdraw}
                          disabled={isWithdrawing}
                          className="px-8 py-4 rounded-xl font-bold text-lg transition-all duration-300 transform hover:scale-105 bg-red-600 hover:bg-red-700 text-white shadow-lg shadow-red-500/25 disabled:opacity-60"
                        >
                          Withdraw Application
                        </button>
                      ) : (
                        <button
                          onClick={handleApply}
                          disabled={applyDisabled}
                          className={`px-8 py-4 rounded-xl font-bold text-lg transition-all duration-300 transform shadow-lg ${
                            applyDisabled
                              ? 'bg-gray-400 text-gray-600 cursor-not-allowed shadow-gray-500/25'
                              : 'hover:scale-105 bg-gradient-to-r from-primary-600 via-primary-700 to-purple-700 hover:from-primary-700 hover:via-primary-800 hover:to-purple-800 text-white shadow-primary-500/25'
                          }`}
                        >
                          {!isAuthenticated
                            ? 'Login to Apply'
                            : !isJobSeeker
                            ? 'Job Seekers Only'
                            : profileIncomplete
                            ? 'Complete Profile First'
                            : 'Apply Now'}
                        </button>
                      )}

                      <button
                        onClick={handleSave}
                        disabled={isSaving}
                        className={`px-8 py-4 rounded-xl font-semibold transition-all duration-300 border-2 disabled:opacity-60 ${
                          saved
                            ? 'border-primary-600 bg-primary-50 text-primary-700 dark:bg-primary-900/20 dark:text-primary-300'
                            : 'border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:border-primary-600 hover:text-primary-600 dark:hover:text-primary-400'
                        }`}
                      >
                        {saved ? '❤️ Saved' : isAuthenticated ? '❤️ Save Job' : '❤️ Login to Save'}
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {/* Job Description */}
            <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-lg border-2 border-gray-200 dark:border-gray-700 p-8 mb-8">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Job Description</h2>
              <div className="prose prose-gray dark:prose-invert max-w-none">
                <div className={`text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-line ${!showFullDescription && isLongDescription ? 'line-clamp-6' : ''}`}>
                  {description}
                </div>
                {isLongDescription && (
                  <button
                    onClick={() => setShowFullDescription(!showFullDescription)}
                    className="text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 font-semibold mt-4 inline-flex items-center"
                  >
                    {showFullDescription ? 'Show Less' : 'Read More'}
                    <svg className={`w-4 h-4 ml-1 transition-transform ${showFullDescription ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>
                )}
              </div>
            </div>

            {/* Requirements */}
            {requirements.length > 0 && (
              <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-lg border-2 border-gray-200 dark:border-gray-700 p-8 mb-8">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Requirements</h2>
                <div className="space-y-4">
                  {requirements.map((req, index) => (
                    <div key={index} className="flex items-start space-x-3">
                      <div className="w-2 h-2 bg-primary-600 rounded-full mt-2 flex-shrink-0"></div>
                      <span className="text-gray-700 dark:text-gray-300">{req}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Benefits */}
            {benefits.length > 0 && (
              <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-lg border-2 border-gray-200 dark:border-gray-700 p-8 mb-8">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Benefits & Perks</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {benefits.map((benefit, index) => (
                    <div key={index} className="flex items-center space-x-3 p-3 rounded-xl bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-700/50 dark:to-gray-800/50">
                      <div className="w-8 h-8 bg-primary-100 dark:bg-primary-900/30 rounded-lg flex items-center justify-center flex-shrink-0">
                        <svg className="w-4 h-4 text-primary-600 dark:text-primary-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                      <span className="text-gray-700 dark:text-gray-300 font-medium">{benefit}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            {/* Job Overview */}
            <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-lg border-2 border-gray-200 dark:border-gray-700 p-8 mb-8">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Job Overview</h3>
              <div className="space-y-6">
                {[
                  ['Job Type', job.jobType],
                  ['Experience Level', job.experienceLevel],
                  ['Work Type', job.workType],
                  ['Category', job.category],
                  ['Remote Available', job.remote ? 'Yes' : 'No'],
                ].map(([label, value]) => (
                  <div key={label}>
                    <div className="text-sm text-gray-500 dark:text-gray-400 mb-1">{label}</div>
                    <div className="text-gray-900 dark:text-white font-semibold">{value || '-'}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Company Info */}
            <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-lg border-2 border-gray-200 dark:border-gray-700 p-8 mb-8">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6">About {company}</h3>
              <div className="text-center mb-6">
                <div className="mb-4 flex justify-center">
                  <Logo {...logoProps} size="w-16 h-16" />
                </div>
                <h4 className="text-lg font-bold text-gray-900 dark:text-white mb-2">{company}</h4>
                {job.companyDescription && (
                  <p className="text-gray-600 dark:text-gray-400 text-sm mb-4">{job.companyDescription}</p>
                )}
              </div>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-500 dark:text-gray-400">Industry</span>
                  <span className="text-gray-900 dark:text-white font-semibold">{job.category || '-'}</span>
                </div>
                {job.companySize && (
                  <div className="flex justify-between">
                    <span className="text-gray-500 dark:text-gray-400">Company Size</span>
                    <span className="text-gray-900 dark:text-white font-semibold">{job.companySize}</span>
                  </div>
                )}
                {job.companyFounded && (
                  <div className="flex justify-between">
                    <span className="text-gray-500 dark:text-gray-400">Founded</span>
                    <span className="text-gray-900 dark:text-white font-semibold">{job.companyFounded}</span>
                  </div>
                )}
              </div>
              <Link
                to={`/companies/${companySlug(company)}`}
                className="w-full mt-6 px-6 py-3 border-2 border-primary-600 text-primary-600 dark:text-primary-400 rounded-xl font-semibold hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors text-center block"
              >
                View Company Profile
              </Link>
            </div>

            {/* Share */}
            <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-lg border-2 border-gray-200 dark:border-gray-700 p-8">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Share this job</h3>
              <div className="flex space-x-3">
                <button onClick={shareLinkedIn} className="flex-1 p-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors">
                  LinkedIn
                </button>
                <button onClick={shareTwitter} className="flex-1 p-3 bg-gray-800 text-white rounded-xl hover:bg-gray-900 transition-colors">
                  Twitter
                </button>
                <button
                  onClick={copyLink}
                  aria-label="Copy link"
                  className="p-3 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.367 2.684 3 3 0 00-5.367-2.684z" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Apply Confirmation Modal */}
      <ConfirmationModal
        isOpen={showApplyModal}
        onClose={() => setShowApplyModal(false)}
        onConfirm={confirmApply}
        title="Apply for this Job?"
        message={`You are about to apply for the position of ${job.title} at ${company}. Make sure your profile is up to date before submitting your application.`}
        confirmText="Yes, Apply"
        cancelText="Cancel"
        type="success"
      />

      {/* Withdraw Confirmation Modal */}
      <ConfirmationModal
        isOpen={showWithdrawModal}
        onClose={() => setShowWithdrawModal(false)}
        onConfirm={confirmWithdraw}
        title="Withdraw Application?"
        message="Are you sure you want to withdraw your application? This action cannot be undone."
        confirmText="Yes, Withdraw"
        cancelText="Cancel"
        type="danger"
      />
    </div>
  )
}

export default JobDetail