import { Link } from 'react-router-dom'
import { useAuth } from '../context/useAuth';
import Hero from '../components/Hero'
import JobsSection from '../components/JobsSection'
import CompaniesSection from '../components/CompaniesSection'
import { Button, PageTransition } from '../components/ui'

const Home = () => {
  const { user, isJobSeeker } = useAuth()

  return (
    <PageTransition mode="fade">
      <Hero />
      
      {/* Profile Completion Banner for Job Seekers */}
      {isJobSeeker && !user?.profileComplete && (
        <div className="bg-warning/10 border border-warning/20 animate-fade-slide-up">
          <div className="max-w-7xl mx-auto px-6 py-4">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-warning/20">
                  <svg className="w-5 h-5 text-warning" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L12.732 4.5c-.77-.833-2.186-.833-2.954 0L2.857 16.5c-.77.833.192 2.5 1.732 2.5z" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-callout font-semibold text-label">Complete Your Profile to Start Applying</h3>
                  <p className="text-footnote text-secondary-label">Add your resume, skills, and experience to unlock job applications and get discovered by employers.</p>
                </div>
              </div>
              <Link to="/profile">
                <Button size="sm">Complete Profile</Button>
              </Link>
            </div>
          </div>
        </div>
      )}
      
      <JobsSection />
      <CompaniesSection />
    </PageTransition>
  )
}

export default Home