import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useJobs } from '../context/useJobs';
import { useJobsData } from '../contexts/useJobsData';
import { useAuth } from '../context/useAuth';
import { Button, Badge, Card, CardContent, Sheet, Avatar, AvatarImage, AvatarFallback, Separator, PageTransition } from '../components/ui'
import { formatSalary, getTimeAgo } from '../lib/utils'

const JobDetail = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [job, setJob] = useState(null)
  const [showFullDescription, setShowFullDescription] = useState(false)
  const [showApplySheet, setShowApplySheet] = useState(false)
  const [showWithdrawSheet, setShowWithdrawSheet] = useState(false)
  
  const { applyForJob, saveJob, unsaveJob, isJobApplied, isJobSaved, withdrawApplication, getJobByIdSync } = useJobs()
  const { jobs: apiJobs, getJobById } = useJobsData()
  const { user, isAuthenticated, isJobSeeker, isEmployer } = useAuth()

  useEffect(() => {
    let foundJob = getJobById(id)
    if (!foundJob) {
      foundJob = getJobByIdSync(id, apiJobs)
    }
    if (foundJob) {
      setJob(foundJob)
    }
  }, [id, getJobById, getJobByIdSync, apiJobs])

  const showNotification = (message) => {
    // Using toast would be better, but keeping simple for now
    alert(message)
  }

  const handleApply = () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: { pathname: `/jobs/${id}` } } })
      return
    }
    if (!isJobSeeker) {
      showNotification('Only job seekers can apply for jobs', 'error')
      return
    }
    setShowApplySheet(true)
  }

  const confirmApply = async () => {
    const result = await applyForJob(job)
    if (result.success) {
      showNotification(result.message, 'success')
      setShowApplySheet(false)
    } else {
      if (result.requiresProfile) {
        showNotification(result.error, 'error')
        setTimeout(() => { navigate('/profile') }, 2000)
      } else {
        showNotification(result.error, 'error')
      }
    }
  }

  const handleSave = async () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: { pathname: `/jobs/${id}` } } })
      return
    }
    if (!isJobSeeker) {
      showNotification('Only job seekers can save jobs', 'error')
      return
    }
    const isSaved = isJobSaved(job.id)
    const result = isSaved ? await unsaveJob(job.id) : await saveJob(job)
    if (result.success) {
      showNotification(result.message, 'success')
    } else {
      showNotification(result.error, 'error')
    }
  }

  const handleWithdraw = () => {
    if (!isAuthenticated || !isJobSeeker) return
    setShowWithdrawSheet(true)
  }

  const confirmWithdraw = async () => {
    const result = await withdrawApplication(job.id)
    if (result.success) {
      showNotification(result.message, 'success')
      setShowWithdrawSheet(false)
    } else {
      showNotification(result.error, 'error')
    }
  }

  if (!job) {
    return (
      <div className="min-h-[calc(100vh-4rem)] bg-system flex items-center justify-center px-6">
        <div className="text-center">
          <h2 className="text-headline font-semibold text-label mb-4">Job Not Found</h2>
          <p className="text-secondary-label mb-6">The job you're looking for doesn't exist.</p>
          <Link to="/jobs">
            <Button variant="secondary">Back to Jobs</Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <PageTransition mode="fade">
      <div className="min-h-[calc(100vh-4rem)] bg-system">
      {/* Header Section */}
      <section className="bg-system border-b border-separator">
        <div className="max-w-7xl mx-auto px-6 py-8">
          {/* Breadcrumb */}
          <nav className="mb-6" aria-label="Breadcrumb">
            <ol className="flex items-center gap-2 text-sm">
              <li><Link to="/" className="text-link hover:underline">Home</Link></li>
              <li className="text-tertiary-label">/</li>
              <li><Link to="/jobs" className="text-link hover:underline">Jobs</Link></li>
              <li className="text-tertiary-label">/</li>
              <li className="text-secondary-label truncate max-w-[200px]">{job.title}</li>
            </ol>
          </nav>

          <Card padding="lg" className="shadow-elevation-1">
            <CardContent className="pt-0">
              <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
                <div className="flex-1">
                  <div className="flex items-center gap-4 mb-6">
                    <Avatar className="w-16 h-16">
                      <AvatarImage src={job.companyLogo} alt="" />
                      <AvatarFallback>{job.company.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <h1 className="text-headline font-semibold text-label truncate mb-2">{job.title}</h1>
                      <div className="flex flex-wrap items-center gap-3 text-callout text-secondary-label mb-4">
                        <span className="font-medium text-label">{job.company}</span>
                        <span aria-hidden="true">•</span>
                        <span className="flex items-center gap-1.5">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                          </svg>
                          {job.location}
                        </span>
                        <span aria-hidden="true">•</span>
                        <span>{job.jobType}</span>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <Badge size="sm">{job.workType}</Badge>
                        <Badge variant="primary" size="sm">{job.category}</Badge>
                        <Badge variant="secondary" size="sm">{job.experienceLevel}</Badge>
                        {job.featured && <Badge variant="warning" size="sm">Featured</Badge>}
                        {job.urgent && <Badge variant="destructive" size="sm">Urgent</Badge>}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="lg:w-[280px] flex flex-col items-center lg:items-end gap-4">
                  <div className="text-title-1 font-semibold text-label text-center lg:text-right">
                    {formatSalary(job.salary.min, job.salary.max)}
                  </div>
                  <p className="text-footnote text-tertiary-label text-center lg:text-right">
                    Posted {getTimeAgo(job.postedDate)} • {job.applicationsCount} applicants
                  </p>
                  
                  <div className="flex flex-col sm:flex-row lg:flex-col gap-2 w-full lg:w-auto">
                    {!isEmployer && (
                      <>
                        {job && isJobApplied(job.id) ? (
                          <Button variant="destructive" className="w-full lg:w-auto" onClick={handleWithdraw}>
                            Withdraw Application
                          </Button>
                        ) : (
                          <Button variant="primary" className="w-full lg:w-auto" onClick={handleApply} disabled={isAuthenticated && isJobSeeker && !user?.profileComplete}>
                            {!isAuthenticated ? 'Login to Apply' : !isJobSeeker ? 'Job Seekers Only' : !user?.profileComplete ? 'Complete Profile First' : 'Apply Now'}
                          </Button>
                        )}
                        <Button variant="secondary" className="w-full lg:w-auto" onClick={handleSave}>
                          {job && isJobSaved(job.id) ? '❤️ Saved' : 'Save Job'}
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Content */}
      <section className="py-12 bg-system">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid lg:grid-cols-[1fr_320px] gap-8">
            {/* Main Content */}
            <div className="space-y-6">
              {/* Job Description */}
              <Card padding="lg">
                <CardContent className="pt-0">
                  <h2 className="text-title-1 font-semibold text-label mb-6">Job Description</h2>
                  <div className={`text-body text-secondary-label leading-relaxed ${!showFullDescription ? 'line-clamp-8' : ''}`}>
                    {job.description}
                  </div>
                  <button
                    onClick={() => setShowFullDescription(!showFullDescription)}
                    className="mt-4 text-link hover:underline font-medium flex items-center gap-1"
                  >
                    {showFullDescription ? 'Show Less' : 'Read More'}
                    <svg className={`w-4 h-4 transition-transform ${showFullDescription ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>
                </CardContent>
              </Card>

              {/* Requirements */}
              <Card padding="lg">
                <CardContent className="pt-0">
                  <h2 className="text-title-1 font-semibold text-label mb-6">Requirements</h2>
                  <ul className="space-y-4">
                    {job.requirements.map((req, index) => (
                      <li key={index} className="flex gap-3 text-body text-secondary-label">
                        <span className="w-1.5 h-1.5 rounded-full bg-link flex-shrink-0 mt-2.5" />
                        <span>{req}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              {/* Benefits */}
              <Card padding="lg">
                <CardContent className="pt-0">
                  <h2 className="text-title-1 font-semibold text-label mb-6">Benefits & Perks</h2>
                  <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {job.benefits.map((benefit, index) => (
                      <li key={index} className="flex items-center gap-3 p-3 rounded-lg bg-secondary-system-fill">
                        <svg className="w-5 h-5 text-link flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        <span className="text-body text-secondary-label">{benefit}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </div>

            {/* Sidebar */}
            <aside className="lg:sticky lg:top-24 space-y-6">
              {/* Job Overview */}
              <Card padding="lg">
                <CardContent className="pt-0">
                  <h3 className="text-title-2 font-semibold text-label mb-6">Job Overview</h3>
                  <dl className="space-y-5">
                    <div>
                      <dt className="text-footnote text-tertiary-label mb-1">Job Type</dt>
                      <dd className="text-body font-medium text-label">{job.jobType}</dd>
                    </div>
                    <div>
                      <dt className="text-footnote text-tertiary-label mb-1">Experience Level</dt>
                      <dd className="text-body font-medium text-label">{job.experienceLevel}</dd>
                    </div>
                    <div>
                      <dt className="text-footnote text-tertiary-label mb-1">Work Type</dt>
                      <dd className="text-body font-medium text-label">{job.workType}</dd>
                    </div>
                    <div>
                      <dt className="text-footnote text-tertiary-label mb-1">Category</dt>
                      <dd className="text-body font-medium text-label">{job.category}</dd>
                    </div>
                    <div>
                      <dt className="text-footnote text-tertiary-label mb-1">Remote Available</dt>
                      <dd className="text-body font-medium text-label">{job.remote ? 'Yes' : 'No'}</dd>
                    </div>
                  </dl>
                </CardContent>
              </Card>

              {/* Company Info */}
              <Card padding="lg">
                <CardContent className="pt-0">
                  <h3 className="text-title-2 font-semibold text-label mb-6">About {job.company}</h3>
                  <div className="text-center mb-6">
                    <Avatar className="w-16 h-16 mx-auto mb-4">
                      <AvatarImage src={job.companyLogo} alt="" />
                      <AvatarFallback>{job.company.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <h4 className="text-callout font-semibold text-label mb-2">{job.company}</h4>
                    <p className="text-footnote text-secondary-label mb-4">Leading technology company focused on innovation and growth.</p>
                  </div>
                  <dl className="space-y-3 mb-6">
                    <div className="flex justify-between">
                      <dt className="text-footnote text-tertiary-label">Industry</dt>
                      <dd className="text-footnote font-medium text-label">{job.category}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-footnote text-tertiary-label">Company Size</dt>
                      <dd className="text-footnote font-medium text-label">1001-5000</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-footnote text-tertiary-label">Founded</dt>
                      <dd className="text-footnote font-medium text-label">2010</dd>
                    </div>
                  </dl>
                  <Link to={`/companies/${job.company.toLowerCase().replace(/\s+/g, '-')}`}>
                    <Button variant="outline" className="w-full">View Company Profile</Button>
                  </Link>
                </CardContent>
              </Card>

              {/* Share */}
              <Card padding="lg">
                <CardContent className="pt-0">
                  <h3 className="text-title-2 font-semibold text-label mb-4">Share this job</h3>
                  <div className="flex gap-2">
                    <Button variant="secondary" className="flex-1">LinkedIn</Button>
                    <Button variant="secondary" className="flex-1">Twitter</Button>
                    <Button variant="ghost" className="p-2" aria-label="Copy link">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                      </svg>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </aside>
          </div>
        </div>
      </section>

      {/* Apply Sheet */}
      <Sheet
        open={showApplySheet}
        onOpenChange={setShowApplySheet}
        title="Apply for this Job?"
        description={`You are about to apply for the position of ${job?.title} at ${job?.company}. Make sure your profile is up to date before submitting your application.`}
      >
        <div className="flex gap-3">
          <Button variant="secondary" className="flex-1" onClick={() => setShowApplySheet(false)}>Cancel</Button>
          <Button variant="primary" className="flex-1" onClick={confirmApply}>Yes, Apply</Button>
        </div>
      </Sheet>

      {/* Withdraw Sheet */}
      <Sheet
        open={showWithdrawSheet}
        onOpenChange={setShowWithdrawSheet}
        title="Withdraw Application?"
        description="Are you sure you want to withdraw your application? This action cannot be undone."
      >
        <div className="flex gap-3">
          <Button variant="secondary" className="flex-1" onClick={() => setShowWithdrawSheet(false)}>Cancel</Button>
          <Button variant="destructive" className="flex-1" onClick={confirmWithdraw}>Yes, Withdraw</Button>
        </div>
      </Sheet>
    </div>
    </PageTransition>
  )
}

export default JobDetail