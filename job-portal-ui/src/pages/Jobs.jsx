import { useState, useMemo, useEffect } from 'react'
import { Link, useSearchParams, useNavigate } from 'react-router-dom'
import { jobTitles, experienceLevels } from '../data/mockData'
import { useJobs } from '../context/useJobs';
import { useJobsData } from '../contexts/useJobsData';
import { useAuth } from '../context/useAuth';
import { Button, Input, Card, CardContent, Badge, Separator, AnimatedList, AnimatedItem, AnimatedCard, PageTransition } from '../components/ui'
import ConfirmationModal from '../components/ConfirmationModal'
import { formatSalary, getTimeAgo } from '../lib/utils'

const Jobs = () => {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const [searchTerm, setSearchTerm] = useState('')
  const [locationFilter, setLocationFilter] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [experienceFilter, setExperienceFilter] = useState('')
  const [workTypeFilter, setWorkTypeFilter] = useState('')
  const [salaryMinFilter, setSalaryMinFilter] = useState('')
  const [remoteOnly, setRemoteOnly] = useState(false)
  const [sortBy, setSortBy] = useState('recent')
  const [currentPage, setCurrentPage] = useState(1)
  const jobsPerPage = 20
  const [notification, setNotification] = useState(null)
  const [showApplyModal, setShowApplyModal] = useState(false)
  const [showWithdrawModal, setShowWithdrawModal] = useState(false)
  const [selectedJob, setSelectedJob] = useState(null)
  
  const { applyForJob, saveJob, unsaveJob, isJobApplied, isJobSaved, withdrawApplication, getAllJobsSync } = useJobs()
  const { jobs: apiJobs, loading: jobsLoading, error: jobsError } = useJobsData()
  const { isAuthenticated, isJobSeeker, isEmployer, user } = useAuth()

  const allJobs = useMemo(() => getAllJobsSync(apiJobs), [apiJobs, getAllJobsSync])

  useEffect(() => {
    const searchParam = searchParams.get('search')
    const locationParam = searchParams.get('location')
    const companyParam = searchParams.get('company')
    if (searchParam) setSearchTerm(searchParam)
    if (locationParam) setLocationFilter(locationParam)
    if (companyParam) setSearchTerm(companyParam)
  }, [searchParams])

  const filteredJobs = useMemo(() => {
    let filtered = allJobs.filter(job => {
      const matchesSearch = job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           job.company.toLowerCase().includes(searchTerm.toLowerCase())
      const matchesLocation = !locationFilter || job.location.toLowerCase().includes(locationFilter.toLowerCase())
      const matchesCategory = !categoryFilter || job.category === categoryFilter
      const matchesExperience = !experienceFilter || job.experienceLevel === experienceFilter
      const matchesWorkType = !workTypeFilter || job.workType === workTypeFilter
      const matchesSalary = !salaryMinFilter || job.salary.min >= parseInt(salaryMinFilter)
      const matchesRemote = !remoteOnly || job.remote
      return matchesSearch && matchesLocation && matchesCategory && matchesExperience && matchesWorkType && matchesSalary && matchesRemote
    })

    switch (sortBy) {
      case 'recent': filtered.sort((a, b) => new Date(b.postedDate) - new Date(a.postedDate)); break
      case 'salary-high': filtered.sort((a, b) => b.salary.max - a.salary.max); break
      case 'salary-low': filtered.sort((a, b) => a.salary.min - b.salary.min); break
      case 'company': filtered.sort((a, b) => a.company.localeCompare(b.company)); break
    }
    return filtered
  }, [allJobs, searchTerm, locationFilter, categoryFilter, experienceFilter, workTypeFilter, salaryMinFilter, remoteOnly, sortBy])

  const totalPages = Math.ceil(filteredJobs.length / jobsPerPage)
  const paginatedJobs = filteredJobs.slice((currentPage - 1) * jobsPerPage, currentPage * jobsPerPage)

  const resetFilters = () => { setSearchTerm(''); setLocationFilter(''); setCategoryFilter(''); setExperienceFilter(''); setWorkTypeFilter(''); setSalaryMinFilter(''); setRemoteOnly(false); setCurrentPage(1); }

  const showNotification = (message, type = 'success') => { setNotification({ message, type }); setTimeout(() => setNotification(null), 3000); }

  const handleQuickApply = (job) => { if (!isAuthenticated || !isJobSeeker) return; setSelectedJob(job); setShowApplyModal(true); }
  const confirmApply = async () => { if (!selectedJob) return; const result = await applyForJob(selectedJob); if (result.success) { showNotification(result.message, 'success'); } else { if (result.requiresProfile) { showNotification(result.error, 'error'); setTimeout(() => navigate('/profile'), 2000); } else { showNotification(result.error, 'error'); } } setSelectedJob(null); }
  const handleWithdraw = (job) => { setSelectedJob(job); setShowWithdrawModal(true); }
  const confirmWithdraw = async () => { if (!selectedJob) return; const result = await withdrawApplication(selectedJob.id); if (result.success) showNotification(result.message, 'success'); else showNotification(result.error, 'error'); setSelectedJob(null); }
  const handleSaveToggle = async (job) => { if (!isAuthenticated || !isJobSeeker) return; const isSaved = isJobSaved(job.id); const result = isSaved ? await unsaveJob(job.id) : await saveJob(job); if (result.success) showNotification(result.message, 'success'); else showNotification(result.error, 'error'); }

  if (jobsLoading) return <div className="min-h-[calc(100vh-4rem)] bg-system flex items-center justify-center"><div className="text-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-link mx-auto mb-4"></div><p className="text-secondary-label">Loading jobs...</p></div></div>
  if (jobsError) return <div className="min-h-[calc(100vh-4rem)] bg-system flex items-center justify-center px-6"><div className="text-center max-w-md"><div className="text-6xl mb-4">⚠️</div><h2 className="text-headline font-semibold text-label mb-2">Error Loading Jobs</h2><p className="text-secondary-label mb-6">{jobsError}</p><Button onClick={() => window.location.reload()}>Try Again</Button></div></div>

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-system">
      {/* Header */}
      <section className="bg-system border-b border-separator">
        <div className="max-w-7xl mx-auto px-6 py-12">
          <div className="text-center mb-8">
            <h1 className="text-headline font-semibold text-label mb-4">Find Your Perfect Job</h1>
            <p className="text-body text-secondary-label max-w-2xl mx-auto mb-6">Explore {allJobs.length} job opportunities from top companies worldwide</p>
            <Button variant="secondary" size="sm"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v15h15M4 4l15 15" /></svg> Refresh</Button>
          </div>

          {/* Search and Filters */}
          <Card padding="lg" className="shadow-elevation-1">
            <CardContent className="pt-0 space-y-6">
              {/* Main Search */}
              <div className="grid lg:grid-cols-2 gap-4">
                <Input label="Job Search" type="search" placeholder="Job title, company, or keywords..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
                <Input label="Location" type="search" placeholder="City, state, or country..." value={locationFilter} onChange={e => setLocationFilter(e.target.value)} />
              </div>

              {/* Advanced Filters */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <select value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)} className="w-full h-12 px-3 bg-tertiary-system bg-system border border-separator rounded-[var(--radius-md)] text-body text-label focus:outline-none focus:ring-2 focus:ring-link/30 focus:border-link appearance-none">
                  <option value="">All Categories</option>
                  {Object.keys(jobTitles).map(cat => <option key={cat} value={cat}>{cat}</option>)}
                </select>
                <select value={experienceFilter} onChange={e => setExperienceFilter(e.target.value)} className="w-full h-12 px-3 bg-tertiary-system bg-system border border-separator rounded-[var(--radius-md)] text-body text-label focus:outline-none focus:ring-2 focus:ring-link/30 focus:border-link appearance-none">
                  <option value="">All Experience</option>
                  {experienceLevels.map(l => <option key={l} value={l}>{l}</option>)}
                </select>
                <select value={workTypeFilter} onChange={e => setWorkTypeFilter(e.target.value)} className="w-full h-12 px-3 bg-tertiary-system bg-system border border-separator rounded-[var(--radius-md)] text-body text-label focus:outline-none focus:ring-2 focus:ring-link/30 focus:border-link appearance-none">
                  <option value="">All Work Types</option>
                  <option value="Remote">Remote</option>
                  <option value="Hybrid">Hybrid</option>
                  <option value="On-site">On-site</option>
                </select>
                <Input type="number" label="Min Salary ($)" placeholder="Min Salary ($)" value={salaryMinFilter} onChange={e => setSalaryMinFilter(e.target.value)} />
              </div>

              {/* Remote Toggle and Actions */}
              <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
                <div className="flex items-center gap-4">
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input type="checkbox" className="sr-only" checked={remoteOnly} onChange={e => setRemoteOnly(e.target.checked)} />
                    <div className={`relative w-10 h-6 rounded-full transition-colors ${remoteOnly ? 'bg-link' : 'bg-tertiary-label'}`}><div className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform ${remoteOnly ? 'translate-x-5' : ''}`} /></div>
                    <span className="text-callout font-medium text-secondary-label">Remote Only</span>
                  </label>
                  <Button variant="ghost" size="sm" onClick={resetFilters}>Clear All Filters</Button>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-footnote text-tertiary-label">Sort by:</span>
                  <select value={sortBy} onChange={e => setSortBy(e.target.value)} className="w-auto h-10 px-3 bg-tertiary-system bg-system border border-separator rounded-[var(--radius-md)] text-body text-label focus:outline-none focus:ring-2 focus:ring-link/30 focus:border-link appearance-none">
                    <option value="recent">Most Recent</option>
                    <option value="salary-high">Salary: High to Low</option>
                    <option value="salary-low">Salary: Low to High</option>
                    <option value="company">Company A-Z</option>
                  </select>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Results */}
      <section className="py-12 bg-system">
        <div className="max-w-7xl mx-auto px-6">
          <div className="mb-8 flex justify-between items-center">
            <div>
              <h2 className="text-title-1 font-semibold text-label">{filteredJobs.length} Jobs Found</h2>
              <p className="text-secondary-label">Showing {((currentPage - 1) * jobsPerPage) + 1}-{Math.min(currentPage * jobsPerPage, filteredJobs.length)} of {filteredJobs.length} results</p>
            </div>
          </div>

          {notification && (
            <div className={`mb-6 p-3 rounded-lg ${notification.type === 'success' ? 'bg-green-500/10 text-green-600' : 'bg-destructive/10 text-destructive'}`} role="alert">
              <div className="flex items-center gap-2">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">{notification.type === 'success' ? <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /> : <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />}</svg>
                {notification.message}
              </div>
            </div>
          )}

          {/* Job Cards */}
          <AnimatedList staggerDelay={0.06} className="space-y-4">
            {paginatedJobs.map((job) => (
              <AnimatedItem key={job.id} data-animated-item>
                <Link to={`/jobs/${job.id}`} className="block">
                  <AnimatedCard hover className="transition-shadow duration-200" padding="lg">
                    <CardContent className="pt-0">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start gap-3 mb-3">
                          <div className="relative w-12 h-12 rounded-lg bg-secondary-system-fill flex-shrink-0 flex items-center justify-center overflow-hidden">
                            <img src={job.companyLogo} alt={`${job.company} logo`} className="w-8 h-8 object-contain" onError={e => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; }} />
                            <div className="text-xl font-semibold text-link hidden w-8 h-8 items-center justify-center">{job.company.charAt(0)}</div>
                          </div>
                          <div className="min-w-0">
                            <h3 className="text-title-3 font-semibold text-label truncate group-hover:text-link transition-colors">{job.title}</h3>
                            <p className="text-callout text-secondary-label truncate">{job.company}</p>
                          </div>
                        </div>
                        <dl className="flex flex-wrap items-center gap-4 text-footnote text-tertiary-label">
                          <dt className="flex items-center gap-1.5"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>{job.location}</dt>
                          <dt className="flex items-center gap-1.5"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>{job.jobType}</dt>
                        </dl>
                        <div className="flex flex-wrap gap-2 mt-3">
                          <Badge size="sm" variant={job.workType === 'Remote' ? 'success' : job.workType === 'Hybrid' ? 'primary' : 'secondary'}>{job.workType}</Badge>
                          <Badge variant="primary" size="sm">{job.category}</Badge>
                          <Badge variant="secondary" size="sm">{job.experienceLevel}</Badge>
                          {job.featured && <Badge variant="warning" size="sm">Featured</Badge>}
                          {job.urgent && <Badge variant="destructive" size="sm">Urgent</Badge>}
                        </div>
                      </div>

                      <div className="lg:w-auto flex flex-col lg:items-end gap-3">
                        <div className="text-title-2 font-semibold text-label text-right">{formatSalary(job.salary.min, job.salary.max)}</div>
                        <p className="text-caption-1 text-quaternary-label text-right">{getTimeAgo(job.postedDate)} • {job.applicationsCount} applicants</p>
                        
                        <div className="flex flex-col sm:flex-row lg:flex-col gap-2 w-full lg:w-auto">
                          {!isEmployer && (
                            <>
                              {isJobApplied(job.id) ? (
                                <Button variant="destructive" className="w-full lg:w-auto" onClick={e => { e.preventDefault(); e.stopPropagation(); handleWithdraw(job); }}>Withdraw</Button>
                              ) : (
                                <Button variant="primary" className="w-full lg:w-auto" onClick={e => { e.preventDefault(); e.stopPropagation(); if (!isAuthenticated) { navigate('/login', { state: { from: { pathname: '/jobs' } } }); return; } handleQuickApply(job); }} disabled={isAuthenticated && isJobSeeker && !user?.profileComplete}>{!isAuthenticated ? 'Login to Apply' : !isJobSeeker ? 'Job Seekers Only' : !user?.profileComplete ? 'Complete Profile' : 'Quick Apply'}</Button>
                              )}
                              <Button variant="secondary" className="w-full lg:w-auto" onClick={e => { e.preventDefault(); e.stopPropagation(); if (!isAuthenticated) { navigate('/login', { state: { from: { pathname: '/jobs' } } }); return; } handleSaveToggle(job); }}>{isJobSaved(job.id) ? 'Saved' : 'Save'}</Button>
                            </>
                          )}
                          <Link to={`/jobs/${job.id}`}><Button variant="outline" className="w-full lg:w-auto">View Details</Button></Link>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                  </AnimatedCard>
                </Link>
              </AnimatedItem>
            ))}
          </AnimatedList>

          {totalPages > 1 && (
            <div className="flex justify-center items-center mt-10 gap-2">
              <Button variant="ghost" size="sm" onClick={() => setCurrentPage(Math.max(1, currentPage - 1))} disabled={currentPage === 1} aria-label="Previous page"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg></Button>
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                const pageNum = Math.max(1, currentPage - 2) + i;
                if (pageNum > totalPages) return null;
                return <Button key={pageNum} variant={currentPage === pageNum ? 'primary' : 'ghost'} size="sm" onClick={() => setCurrentPage(pageNum)} aria-label={`Page ${pageNum}`} aria-current={currentPage === pageNum ? 'page' : undefined}>{pageNum}</Button>;
              })}
              <Button variant="ghost" size="sm" onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))} disabled={currentPage === totalPages} aria-label="Next page"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg></Button>
            </div>
          )}
        </div>
      </section>

      <ConfirmationModal isOpen={showApplyModal} onClose={() => setShowApplyModal(false)} onConfirm={confirmApply} title="Apply for this Job?" message={selectedJob ? `You are about to apply for the position of ${selectedJob.title} at ${selectedJob.company}. Make sure your profile is up to date before submitting your application.` : ''} confirmText="Yes, Apply" cancelText="Cancel" type="success" />
      <ConfirmationModal isOpen={showWithdrawModal} onClose={() => setShowWithdrawModal(false)} onConfirm={confirmWithdraw} title="Withdraw Application?" message="Are you sure you want to withdraw your application? This action cannot be undone." confirmText="Yes, Withdraw" cancelText="Cancel" type="danger" />
    </div>
  )
}

export default Jobs