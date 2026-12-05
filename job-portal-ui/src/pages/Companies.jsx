import { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useCompanies } from '../contexts/useCompanies';
import { useJobsData } from '../contexts/useJobsData';
import { Button, Input, Card, CardContent, Badge, Separator, AnimatedList, AnimatedItem, AnimatedCard, PageTransition } from '../components/ui'
import { renderStars } from '../lib/utils'

const Companies = () => {
  const { companies, loading, error, refetch } = useCompanies()
  const { jobs } = useJobsData()
  const [searchTerm, setSearchTerm] = useState('')
  const [industryFilter, setIndustryFilter] = useState('')
  const [sizeFilter, setSizeFilter] = useState('')
  const [locationFilter, setLocationFilter] = useState('')
  const [ratingFilter, setRatingFilter] = useState('')
  const [sortBy, setSortBy] = useState('name')
  const [currentPage, setCurrentPage] = useState(1)
  const companiesPerPage = 12

  const industries = [...new Set(companies.map(c => c.industry))].sort()
  const sizes = [...new Set(companies.map(c => c.size))].sort()

  const enhancedCompanies = useMemo(() => companies.map(c => ({ ...c, jobCount: jobs.filter(j => j.company === c.name).length })), [companies, jobs])

  const filteredCompanies = useMemo(() => {
    let filtered = enhancedCompanies.filter(c => {
      const ms = c.name.toLowerCase().includes(searchTerm.toLowerCase()) || c.industry.toLowerCase().includes(searchTerm.toLowerCase())
      const mi = !industryFilter || c.industry === industryFilter
      const mz = !sizeFilter || c.size === sizeFilter
      const ml = !locationFilter || c.locations.some(l => l.toLowerCase().includes(locationFilter.toLowerCase()))
      const mr = !ratingFilter || c.rating >= parseFloat(ratingFilter)
      return ms && mi && mz && ml && mr
    })
    switch (sortBy) {
      case 'name': filtered.sort((a,b) => a.name.localeCompare(b.name)); break
      case 'rating': filtered.sort((a,b) => b.rating - a.rating); break
      case 'jobs': filtered.sort((a,b) => b.jobCount - a.jobCount); break
      case 'founded': filtered.sort((a,b) => b.founded - a.founded); break
    }
    return filtered
  }, [enhancedCompanies, searchTerm, industryFilter, sizeFilter, locationFilter, ratingFilter, sortBy])

  const totalPages = Math.ceil(filteredCompanies.length / companiesPerPage)
  const paginatedCompanies = filteredCompanies.slice((currentPage - 1) * companiesPerPage, currentPage * companiesPerPage)

  const resetFilters = () => { setSearchTerm(''); setIndustryFilter(''); setSizeFilter(''); setLocationFilter(''); setRatingFilter(''); setCurrentPage(1); }

  if (loading) return <div className="min-h-[calc(100vh-4rem)] bg-system flex items-center justify-center"><div className="text-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-link mx-auto mb-4"></div><p className="text-secondary-label">Loading companies...</p></div></div>
  if (error) return <div className="min-h-[calc(100vh-4rem)] bg-system flex items-center justify-center px-6"><div className="text-center max-w-md"><div className="text-6xl mb-4">⚠️</div><h2 className="text-headline font-semibold text-label mb-2">Error Loading Companies</h2><p className="text-secondary-label mb-6">{error}</p><Button onClick={refetch}>Try Again</Button></div></div>

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-system">
      {/* Header */}
      <section className="bg-system border-b border-separator">
        <div className="max-w-7xl mx-auto px-6 py-12">
          <div className="text-center mb-8">
            <h1 className="text-headline font-semibold text-label mb-4">Top Companies</h1>
            <p className="text-body text-secondary-label max-w-2xl mx-auto">Discover {companies.length} amazing companies actively hiring top talent</p>
          </div>

          {/* Search and Filters */}
          <Card padding="lg" className="shadow-elevation-1">
            <CardContent className="pt-0 space-y-6">
              <div className="grid lg:grid-cols-2 gap-4">
                <Input label="Company Search" type="search" placeholder="Company name or industry..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
                <Input label="Location" type="search" placeholder="Location..." value={locationFilter} onChange={e => setLocationFilter(e.target.value)} />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <select value={industryFilter} onChange={e => setIndustryFilter(e.target.value)} className="w-full h-12 px-3 bg-tertiary-system bg-system border border-separator rounded-[var(--radius-md)] text-body text-label focus:outline-none focus:ring-2 focus:ring-link/30 focus:border-link appearance-none"><option value="">All Industries</option>{industries.map(i => <option key={i} value={i}>{i}</option>)}</select>
                <select value={sizeFilter} onChange={e => setSizeFilter(e.target.value)} className="w-full h-12 px-3 bg-tertiary-system bg-system border border-separator rounded-[var(--radius-md)] text-body text-label focus:outline-none focus:ring-2 focus:ring-link/30 focus:border-link appearance-none"><option value="">All Sizes</option>{sizes.map(s => <option key={s} value={s}>{s}</option>)}</select>
                <select value={ratingFilter} onChange={e => setRatingFilter(e.target.value)} className="w-full h-12 px-3 bg-tertiary-system bg-system border border-separator rounded-[var(--radius-md)] text-body text-label focus:outline-none focus:ring-2 focus:ring-link/30 focus:border-link appearance-none"><option value="">All Ratings</option><option value="4.5">4.5+ Stars</option><option value="4.0">4.0+ Stars</option><option value="3.5">3.5+ Stars</option><option value="3.0">3.0+ Stars</option></select>
                <select value={sortBy} onChange={e => setSortBy(e.target.value)} className="w-full h-12 px-3 bg-tertiary-system bg-system border border-separator rounded-[var(--radius-md)] text-body text-label focus:outline-none focus:ring-2 focus:ring-link/30 focus:border-link appearance-none"><option value="name">Sort by Name</option><option value="rating">Sort by Rating</option><option value="jobs">Sort by Jobs</option><option value="founded">Sort by Founded</option></select>
              </div>

              <div className="flex justify-between items-center">
                <Button variant="ghost" size="sm" onClick={resetFilters}>Clear All Filters</Button>
                <span className="text-footnote text-tertiary-label">{filteredCompanies.length} companies found</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Results */}
      <section className="py-12 bg-system">
        <div className="max-w-7xl mx-auto px-6">
          <div className="mb-8">
            <h2 className="text-title-1 font-semibold text-label mb-2">{filteredCompanies.length} Companies Found</h2>
            <p className="text-secondary-label">Showing {((currentPage - 1) * companiesPerPage) + 1}-{Math.min(currentPage * companiesPerPage, filteredCompanies.length)} of {filteredCompanies.length} results</p>
          </div>

          <AnimatedList staggerDelay={0.06} className="gap-6 md:grid-cols-2 lg:grid-cols-4 grid">
            {paginatedCompanies.map((company) => (
              <AnimatedItem key={company.name} data-animated-item>
                <Link to={`/companies/${company.name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')}`} className="block">
                  <AnimatedCard hover className="h-full text-center" padding="lg">
                    <CardContent className="pt-0 flex flex-col h-full">
                    <div className="mb-4 flex justify-center">
                      <div className="relative w-14 h-14 rounded-xl bg-secondary-system-fill flex items-center justify-center overflow-hidden">
                        <img src={company.logo} alt={`${company.name} logo`} className="w-8 h-8 object-contain" onError={e => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; }} />
                        <div className="text-xl font-semibold text-link hidden w-8 h-8 items-center justify-center">{company.name.charAt(0)}</div>
                      </div>
                    </div>
                    <h3 className="text-title-3 font-semibold text-label mb-2 line-clamp-1">{company.name}</h3>
                    <p className="text-callout text-secondary-label mb-4">{company.industry}</p>
                    <div className="flex justify-center items-center gap-2 mb-4"><div className="flex">{renderStars(company.rating)}</div><span className="text-footnote font-medium text-label">{company.rating.toFixed(1)}</span></div>
                    <dl className="space-y-3 mb-4 text-footnote text-secondary-label">
                      <div className="flex justify-between"><dt>Open Jobs</dt><dd className="font-medium text-label">{company.jobCount}</dd></div>
                      {company.employees && <div className="flex justify-between"><dt>Employees</dt><dd className="font-medium text-label">{company.employees.toLocaleString()}</dd></div>}
                      <div className="flex justify-between"><dt>Size</dt><dd className="font-medium text-label">{company.size}</dd></div>
                      <div className="flex justify-between"><dt>Founded</dt><dd className="font-medium text-label">{company.founded}</dd></div>
                    </dl>
                    <div className="pt-4 border-t border-separator mb-4">
                      <p className="text-caption-1 text-tertiary-label mb-2">Locations</p>
                      <div className="flex flex-wrap justify-center gap-1">{company.locations.slice(0,3).map((l,i)=><Badge key={i} variant="outline" size="sm">{l}</Badge>)} {company.locations.length>3 && <Badge variant="outline" size="sm">+{company.locations.length-3} more</Badge>}</div>
                    </div>
                    <div className="mt-auto"><Button variant="ghost" className="w-full justify-center gap-2" size="sm">View Company<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7"/></svg></Button></div>
                  </CardContent>
                  </AnimatedCard>
                </Link>
              </AnimatedItem>
            ))}
          </AnimatedList>

          {totalPages > 1 && (
            <div className="flex justify-center items-center mt-10 gap-2">
              <Button variant="ghost" size="sm" onClick={() => setCurrentPage(Math.max(1, currentPage - 1))} disabled={currentPage === 1} aria-label="Previous page"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7"/></svg></Button>
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => { const p = Math.max(1, currentPage - 2) + i; if (p > totalPages) return null; return <Button key={p} variant={currentPage === p ? 'primary' : 'ghost'} size="sm" onClick={() => setCurrentPage(p)} aria-label={`Page ${p}`} aria-current={currentPage === p ? 'page' : undefined}>{p}</Button>; })}
              <Button variant="ghost" size="sm" onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))} disabled={currentPage === totalPages} aria-label="Next page"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7"/></svg></Button>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}

export default Companies