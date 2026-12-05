import { useState, useEffect, useMemo } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useCompanies } from '../contexts/useCompanies';
import { useJobsData } from '../contexts/useJobsData';
import { Button, Badge, Card, CardContent, Avatar, AvatarImage, AvatarFallback, Separator } from '../components/ui'
import { formatSalary, getTimeAgo, renderStars } from '../lib/utils'

const CompanyDetail = () => {
  const { id } = useParams()
  const { loading, getCompanyByName } = useCompanies()
  const { jobs } = useJobsData()
  const [company, setCompany] = useState(null)
  const [activeTab, setActiveTab] = useState('overview')
  const [currentJobPage, setCurrentJobPage] = useState(1)
  const jobsPerPage = 6

  useEffect(() => {
    if (!loading) {
      const foundCompany = getCompanyByName(id)
      setCompany(foundCompany)
    }
  }, [id, loading, getCompanyByName])

  const companyJobs = useMemo(() => {
    if (!company) return []
    return jobs.filter(job => job.company === company.name)
  }, [company, jobs])

  const paginatedJobs = useMemo(() => {
    const startIndex = (currentJobPage - 1) * jobsPerPage
    return companyJobs.slice(startIndex, startIndex + jobsPerPage)
  }, [companyJobs, currentJobPage])

  const totalJobPages = Math.ceil(companyJobs.length / jobsPerPage)

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-4rem)] bg-system flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-link mx-auto mb-4"></div>
          <p className="text-secondary-label">Loading company details...</p>
        </div>
      </div>
    )
  }

  if (!company) {
    return (
      <div className="min-h-[calc(100vh-4rem)] bg-system flex items-center justify-center px-6">
        <div className="text-center">
          <h2 className="text-headline font-semibold text-label mb-4">Company Not Found</h2>
          <p className="text-secondary-label mb-6">The company you're looking for doesn't exist.</p>
          <Link to="/companies"><Button variant="secondary">Back to Companies</Button></Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-system">
      {/* Header Section */}
      <section className="bg-system border-b border-separator">
        <div className="max-w-7xl mx-auto px-6 py-8">
          {/* Breadcrumb */}
          <nav className="mb-6" aria-label="Breadcrumb">
            <ol className="flex items-center gap-2 text-sm">
              <li><Link to="/" className="text-link hover:underline">Home</Link></li>
              <li className="text-tertiary-label">/</li>
              <li><Link to="/companies" className="text-link hover:underline">Companies</Link></li>
              <li className="text-tertiary-label">/</li>
              <li className="text-secondary-label">{company.name}</li>
            </ol>
          </nav>

          <Card padding="lg" className="shadow-elevation-1">
            <CardContent className="pt-0">
              <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
                <div className="flex-1">
                  <div className="flex items-center gap-4 mb-6">
                    <Avatar className="w-16 h-16">
                      <AvatarImage src={company.logo} alt="" />
                      <AvatarFallback>{company.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div>
                      <h1 className="text-headline font-semibold text-label mb-2">{company.name}</h1>
                      <p className="text-callout text-link font-medium mb-4">{company.industry}</p>
                      <div className="flex items-center gap-6 mb-4 flex-wrap">
                        <div className="flex items-center gap-2">
                          <div className="flex">{renderStars(company.rating)}</div>
                          <span className="text-callout font-semibold text-label">{company.rating.toFixed(1)}</span>
                        </div>
                        <span className="text-callout text-secondary-label">Founded {company.founded}</span>
                        <span className="text-callout text-secondary-label">{company.size} Company</span>
                      </div>
                      <div className="flex flex-wrap justify-center lg:justify-start gap-2">
                        <Badge variant="success" size="sm">{companyJobs.length} Open Positions</Badge>
                        <Badge variant="primary" size="sm">{company.locations.length} Locations</Badge>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="lg:w-auto flex flex-col gap-3">
                  <Link to={`/jobs?company=${encodeURIComponent(company.name)}`}>
                    <Button variant="primary" className="w-full lg:w-auto">View All Jobs</Button>
                  </Link>
                  <Button variant="secondary" className="w-full lg:w-auto">Follow Company</Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Content */}
      <section className="py-12 bg-system">
        <div className="max-w-7xl mx-auto px-6">
          {/* Navigation Tabs */}
          <div className="mb-8" role="tablist" aria-label="Company sections">
            <div className="bg-secondary-system-fill rounded-lg p-1 flex gap-1" style={{maxWidth: 'fit-content'}}>
              {[
                { id: 'overview', label: 'Overview', icon: '🏢' },
                { id: 'jobs', label: `Jobs (${companyJobs.length})`, icon: '💼' },
                { id: 'culture', label: 'Culture', icon: '🌟' },
                { id: 'benefits', label: 'Benefits', icon: '🎁' },
              ].map(tab => (
                <button
                  key={tab.id}
                  role="tab"
                  aria-selected={activeTab === tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`
                    flex items-center gap-2 px-4 py-2 rounded-md font-medium text-callout transition-colors duration-150
                    ${activeTab === tab.id
                      ? 'bg-system text-label shadow-elevation-1'
                      : 'text-secondary-label hover:text-label hover:bg-system-fill/50'
                    }
                  `}
                >
                  <span>{tab.icon}</span>
                  <span>{tab.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Tab Content */}
          <div className="grid lg:grid-cols-[1fr_320px] gap-8">
            {/* Main Content */}
            <div className="space-y-6">
              {activeTab === 'overview' && (
                <>
                  <Card padding="lg">
                    <CardContent className="pt-0">
                      <h2 className="text-title-1 font-semibold text-label mb-6">About {company.name}</h2>
                      <div className="prose prose-sm max-w-none text-body text-secondary-label leading-relaxed">
                        <p>{company.description || `${company.name} is a leading ${company.industry.toLowerCase()} company that has been innovating since ${company.founded}. With a strong presence across ${company.locations.length} global locations, we're committed to delivering exceptional value to our customers and creating meaningful opportunities for our employees.`}</p>
                        {!company.description && (
                          <p className="mt-4">As a {company.size.toLowerCase()} organization, we foster a culture of innovation, collaboration, and growth. Our team is passionate about pushing boundaries and creating solutions that make a real difference in people's lives.</p>
                        )}
                      </div>
                    </CardContent>
                  </Card>

                  <Card padding="lg">
                    <CardContent className="pt-0">
                      <h3 className="text-title-2 font-semibold text-label mb-4">Our Mission</h3>
                      <p className="text-body text-secondary-label leading-relaxed">
                        To empower businesses and individuals through innovative technology solutions that drive growth, efficiency, and success in an ever-evolving digital landscape.
                      </p>
                    </CardContent>
                  </Card>

                  <Card padding="lg">
                    <CardContent className="pt-0">
                      <h3 className="text-title-2 font-semibold text-label mb-4">Our Values</h3>
                      <div className="grid md:grid-cols-2 gap-4">
                        {[
                          { title: 'Innovation', desc: 'We embrace new ideas and creative solutions' },
                          { title: 'Excellence', desc: 'We strive for the highest quality in everything we do' },
                          { title: 'Collaboration', desc: 'We work together to achieve common goals' },
                          { title: 'Integrity', desc: 'We act with honesty and transparency' }
                        ].map(value => (
                          <div key={value.title} className="p-4 rounded-lg bg-secondary-system-fill">
                            <h4 className="font-semibold text-label mb-2">{value.title}</h4>
                            <p className="text-footnote text-secondary-label">{value.desc}</p>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </>
              )}

              {activeTab === 'jobs' && (
                <Card padding="lg">
                  <CardContent className="pt-0">
                    <div className="flex justify-between items-center mb-6">
                      <h2 className="text-title-1 font-semibold text-label">Open Positions ({companyJobs.length})</h2>
                      <Link to={`/jobs?company=${encodeURIComponent(company.name)}`} className="text-link hover:underline font-medium text-callout">View All →</Link>
                    </div>

                    <div className="space-y-4">
                      {paginatedJobs.map(job => (
                        <Link key={job.id} to={`/jobs/${job.id}`} className="block p-4 rounded-lg bg-secondary-system-fill hover:bg-system-fill/50 transition-colors duration-150">
                          <div className="flex justify-between items-start">
                            <div className="flex-1 min-w-0">
                              <h3 className="text-callout font-semibold text-label mb-2 truncate">{job.title}</h3>
                              <div className="flex flex-wrap items-center gap-3 text-footnote text-secondary-label mb-2">
                                <span className="flex items-center gap-1.5">
                                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                  </svg>
                                  {job.location}
                                </span>
                                <span aria-hidden="true">•</span>
                                <span>{job.jobType}</span>
                                <Badge size="sm" variant={job.workType === 'Remote' ? 'success' : job.workType === 'Hybrid' ? 'primary' : 'secondary'}>
                                  {job.workType}
                                </Badge>
                              </div>
                              <div className="flex items-center justify-between">
                                <span className="text-link font-semibold">{formatSalary(job.salary.min, job.salary.max)}</span>
                                <span className="text-caption-1 text-tertiary-label">Posted {getTimeAgo(job.postedDate)}</span>
                              </div>
                            </div>
                            <svg className="w-5 h-5 text-link flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                            </svg>
                          </div>
                        </Link>
                      ))}
                    </div>

                    {totalJobPages > 1 && (
                      <div className="flex justify-center items-center mt-8 gap-2">
                        <Button variant="ghost" size="sm" onClick={() => setCurrentJobPage(Math.max(1, currentJobPage - 1))} disabled={currentJobPage === 1} aria-label="Previous page">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
                        </Button>
                        {Array.from({ length: totalJobPages }, (_, i) => i + 1).map(pageNum => (
                          <Button key={pageNum} variant={currentJobPage === pageNum ? 'primary' : 'ghost'} size="sm" onClick={() => setCurrentJobPage(pageNum)} aria-label={`Page ${pageNum}`} aria-current={currentJobPage === pageNum ? 'page' : undefined}>
                            {pageNum}
                          </Button>
                        ))}
                        <Button variant="ghost" size="sm" onClick={() => setCurrentJobPage(Math.min(totalJobPages, currentJobPage + 1))} disabled={currentJobPage === totalJobPages} aria-label="Next page">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}

              {activeTab === 'culture' && (
                <Card padding="lg">
                  <CardContent className="pt-0">
                    <h2 className="text-title-1 font-semibold text-label mb-6">Company Culture</h2>
                    <div className="grid md:grid-cols-2 gap-6">
                      {[
                        { title: 'Work-Life Balance', icon: '⚖️', desc: 'We believe in maintaining a healthy balance between work and personal life.' },
                        { title: 'Learning & Growth', icon: '📚', desc: 'Continuous learning opportunities and professional development programs.' },
                        { title: 'Diversity & Inclusion', icon: '🌍', desc: 'We celebrate diversity and foster an inclusive environment for all.' },
                        { title: 'Innovation Culture', icon: '💡', desc: 'Encouraging creative thinking and innovative solutions.' }
                      ].map(item => (
                        <div key={item.title} className="p-4 rounded-lg bg-secondary-system-fill">
                          <div className="text-3xl mb-3">{item.icon}</div>
                          <h3 className="text-callout font-semibold text-label mb-2">{item.title}</h3>
                          <p className="text-footnote text-secondary-label">{item.desc}</p>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {activeTab === 'benefits' && (
                <Card padding="lg">
                  <CardContent className="pt-0">
                    <h2 className="text-title-1 font-semibold text-label mb-6">Benefits & Perks</h2>
                    <ul className="grid md:grid-cols-2 gap-3">
                      {[
                        '💰 Competitive salary and equity',
                        '🏥 Comprehensive health insurance',
                        '🦷 Dental and vision coverage',
                        '🏖️ Unlimited PTO policy',
                        '💻 Latest tech equipment',
                        '🎓 Learning & development budget',
                        '🍕 Free meals and snacks',
                        '🏋️ Gym membership reimbursement',
                        '🚌 Commuter benefits',
                        '👶 Parental leave policy',
                        '💡 Innovation time (20% projects)',
                        '🌟 Stock option programs'
                      ].map((benefit, index) => (
                        <li key={index} className="flex items-center gap-3 p-3 rounded-lg bg-secondary-system-fill">
                          <span className="text-body text-secondary-label">{benefit}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Sidebar */}
            <aside className="lg:sticky lg:top-24 space-y-6">
              {/* Company Stats */}
              <Card padding="lg">
                <CardContent className="pt-0">
                  <h3 className="text-title-2 font-semibold text-label mb-6">Company Stats</h3>
                  <dl className="space-y-6">
                    <div>
                      <dt className="text-footnote text-tertiary-label mb-1">Founded</dt>
                      <dd className="text-headline font-semibold text-label">{company.founded}</dd>
                    </div>
                    <div>
                      <dt className="text-footnote text-tertiary-label mb-1">Company Size</dt>
                      <dd className="text-headline font-semibold text-label">{company.size}</dd>
                    </div>
                    {company.employees && (
                      <div>
                        <dt className="text-footnote text-tertiary-label mb-1">Employees</dt>
                        <dd className="text-headline font-semibold text-label">{company.employees.toLocaleString()}</dd>
                      </div>
                    )}
                    <div>
                      <dt className="text-footnote text-tertiary-label mb-1">Open Positions</dt>
                      <dd className="text-headline font-semibold text-link">{companyJobs.length}</dd>
                    </div>
                    <div>
                      <dt className="text-footnote text-tertiary-label mb-1">Employee Rating</dt>
                      <dd className="flex items-center gap-2">
                        <div className="flex">{renderStars(company.rating)}</div>
                        <span className="text-headline font-semibold text-label">{company.rating.toFixed(1)}</span>
                      </dd>
                    </div>
                  </dl>
                </CardContent>
              </Card>

              {/* Locations */}
              <Card padding="lg">
                <CardContent className="pt-0">
                  <h3 className="text-title-2 font-semibold text-label mb-6">Our Locations</h3>
                  <ul className="space-y-3">
                    {company.locations.map((location, index) => (
                      <li key={index} className="flex items-center gap-3 p-3 rounded-lg bg-secondary-system-fill">
                        <svg className="w-5 h-5 text-link flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                        <span className="text-callout font-medium text-label">{location}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              {/* Contact */}
              <Card padding="lg">
                <CardContent className="pt-0">
                  <h3 className="text-title-2 font-semibold text-label mb-6">Get In Touch</h3>
                  <div className="space-y-3">
                    {company.website && (
                      <a href={company.website} target="_blank" rel="noopener noreferrer" className="w-full">
                        <Button variant="primary" className="w-full">Visit Website</Button>
                      </a>
                    )}
                    <Button variant="secondary" className="w-full">Follow on LinkedIn</Button>
                    <Button variant="outline" className="w-full">Contact HR</Button>
                  </div>
                </CardContent>
              </Card>
            </aside>
          </div>
        </div>
      </section>
    </div>
  )
}

export default CompanyDetail