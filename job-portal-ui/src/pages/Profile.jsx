import { useState, useEffect } from 'react';
import { useAuth } from '../context/useAuth';
import { useNavigate } from 'react-router-dom';
import { getProfile, updateProfile as updateProfileApi, getProfilePictureUrl } from '../services/profileService';
import { Button, Input, Card, CardContent, CardHeader, CardTitle, CardDescription, Badge, Avatar, AvatarImage, AvatarFallback, Separator } from '../components/ui';

const Profile = () => {
  const { user, updateProfileComplete, isJobSeeker, isLoading: authLoading } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    title: '',
    location: '',
    bio: '',
    experience: '',
    skills: [],
    portfolio: '',
    profileImage: null,
    resume: null,
  });

  const [profilePictureFile, setProfilePictureFile] = useState(null);
  const [resumeFile, setResumeFile] = useState(null);
  const [skillInput, setSkillInput] = useState('');
  const [notification, setNotification] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('basic');

  useEffect(() => {
    if (authLoading) return;
    if (!isJobSeeker) { navigate('/'); return; }

    const loadProfile = async () => {
      try {
        const profileData = await getProfile();
        if (profileData && profileData.id) {
          let profileImageUrl = null;
          if (profileData.profilePictureName) {
            profileImageUrl = await getProfilePictureUrl();
          }
          setFormData({
            name: user?.name || '',
            email: user?.email || '',
            phone: user?.mobileNumber || '',
            title: profileData.jobTitle || '',
            location: profileData.location || '',
            bio: profileData.professionalBio || '',
            experience: profileData.experienceLevel || '',
            skills: [],
            portfolio: profileData.portfolioWebsite || '',
            profileImage: profileImageUrl,
            resume: profileData.resumeName ? 'Uploaded' : null,
          });
        }
      } catch (error) {
        console.error('Error loading profile:', error);
      }
    };

    if (user) loadProfile();
  }, [user, isJobSeeker, navigate, authLoading]);

  const showNotification = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e, fieldName) => {
    const file = e.target.files[0];
    if (!file) return;
    if (fieldName === 'profileImage' && !file.type.startsWith('image/')) {
      showNotification('Please upload a valid image file', 'error'); return;
    }
    if (fieldName === 'resume' && file.type !== 'application/pdf') {
      showNotification('Please upload a PDF file for resume', 'error'); return;
    }
    if (fieldName === 'profileImage') setProfilePictureFile(file);
    else if (fieldName === 'resume') setResumeFile(file);
    const reader = new FileReader();
    reader.onload = (e) => setFormData(prev => ({ ...prev, [fieldName]: e.target.result }));
    reader.readAsDataURL(file);
  };

  const addSkill = () => {
    if (skillInput.trim() && !formData.skills.includes(skillInput.trim())) {
      setFormData(prev => ({ ...prev, skills: [...prev.skills, skillInput.trim()] }));
      setSkillInput('');
    }
  };

  const removeSkill = (skillToRemove) => {
    setFormData(prev => ({ ...prev, skills: prev.skills.filter(s => s !== skillToRemove) }));
  };

  const validateProfile = () => {
    const required = ['name', 'email', 'phone', 'title', 'location', 'bio', 'experience'];
    const missing = required.filter(f => !formData[f]);
    if (missing.length) { showNotification(`Please fill in: ${missing.join(', ')}`, 'error'); return false; }
    if (!formData.resume) { showNotification('Please upload your resume', 'error'); return false; }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateProfile()) return;
    setIsLoading(true);
    try {
      const result = await updateProfileApi(
        { 
          jobTitle: formData.title, 
          location: formData.location, 
          experienceLevel: formData.experience, 
          professionalBio: formData.bio, 
          portfolioWebsite: formData.portfolio || null,
          skills: formData.skills || []
        },
        profilePictureFile, resumeFile
      );
      if (result) {
        showNotification('Profile updated successfully!', 'success');
        let updatedProfileImage = formData.profileImage;
        if (profilePictureFile) updatedProfileImage = await getProfilePictureUrl();
        setFormData(prev => ({ ...prev, profileImage: updatedProfileImage, resume: result.resumeName ? 'Uploaded' : prev.resume }));
        if (updateProfileComplete) {
          const completeness = calculateProfileCompleteness({ ...formData, profileImage: updatedProfileImage, resume: result.resumeName ? 'Uploaded' : formData.resume });
          updateProfileComplete(completeness === 100);
        }
        setProfilePictureFile(null); setResumeFile(null);
      }
    } catch (error) {
      showNotification(error.response?.data?.message || 'An error occurred while updating profile', 'error');
    } finally { setIsLoading(false); }
  };

  const calculateProfileCompleteness = (data) => {
    let score = 0;
    const hasValue = (v) => v && v !== '' && v !== null && v !== undefined;
    ['name','email','phone','title','location','bio'].forEach(f => hasValue(data[f]) && (score += 10));
    hasValue(data.experience) && (score += 10);
    hasValue(data.profileImage) && (score += 10);
    hasValue(data.resume) && (score += 20);
    return Math.min(100, score);
  };

  const completeness = calculateProfileCompleteness(formData);

  if (authLoading) {
    return (
      <div className="min-h-[calc(100vh-4rem)] bg-system flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-link mx-auto mb-4"></div>
          <p className="text-secondary-label">Loading...</p>
        </div>
      </div>
    );
  }

  const tabs = [
    { id: 'basic', label: 'Basic Info' },
    { id: 'files', label: 'Files' }
  ];

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-system py-12">
      <div className="max-w-4xl mx-auto px-6">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-headline font-semibold text-label mb-4">My Profile</h1>
          <p className="text-secondary-label mb-6">Complete your profile to start applying for jobs</p>
          
          {/* Progress Bar */}
          <div className="max-w-md mx-auto">
            <div className="flex justify-between items-center mb-2">
              <span className="text-callout font-medium text-secondary-label">Profile Completeness</span>
              <span className="text-callout font-semibold text-link">{completeness}%</span>
            </div>
            <div className="w-full h-2 bg-secondary-system-fill rounded-full overflow-hidden">
              <div className="h-full bg-link rounded-full transition-all duration-500" style={{ width: `${completeness}%` }} />
            </div>
            {completeness < 100 && (
              <p className="text-caption-1 text-warning mt-2 text-center">Complete your profile to apply for jobs</p>
            )}
          </div>
        </div>

        {notification && (
          <div className={`mb-6 p-3 rounded-lg ${notification.type === 'success' ? 'bg-green-500/10 text-green-600' : 'bg-destructive/10 text-destructive'}`} role="alert">
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                {notification.type === 'success' ? <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /> : <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />}
              </svg>
              {notification.message}
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-tertiary-system bg-system border border-separator rounded-[var(--radius-xl)] shadow-elevation-1 overflow-hidden">
          {/* Tabs */}
          <div className="flex border-b border-separator bg-secondary-system/50">
            {tabs.map(tab => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`
                  flex-1 px-6 py-4 text-callout font-medium transition-colors duration-150
                  ${activeTab === tab.id
                    ? 'text-label border-b-2 border-link -mb-px'
                    : 'text-secondary-label hover:text-label hover:bg-system-fill'
                  }
                `}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="p-6 lg:p-8 space-y-6">
            {/* Basic Info Tab */}
            {activeTab === 'basic' && (
              <>
                {/* Profile Picture */}
                <div className="text-center mb-8">
                  <div className="relative inline-block">
                    <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-system shadow-lg mx-auto mb-4">
                      {formData.profileImage ? (
                        <img src={formData.profileImage} alt="Profile" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full bg-link flex items-center justify-center">
                          <span className="text-white font-bold text-5xl">{formData.name?.charAt(0).toUpperCase() || '?'}</span>
                        </div>
                      )}
                    </div>
                    <label className="absolute bottom-0 right-0 bg-link text-white rounded-full p-2 cursor-pointer hover:opacity-90 transition-opacity">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
                      <input type="file" accept="image/*" onChange={(e) => handleFileChange(e, 'profileImage')} className="hidden" />
                    </label>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-5">
                  <Input label="Full Name *" name="name" value={formData.name} onChange={handleInputChange} required />
                  <Input label="Email *" type="email" name="email" value={formData.email} onChange={handleInputChange} required />
                  <Input label="Phone *" type="tel" name="phone" value={formData.phone} onChange={handleInputChange} required />
                  <Input label="Job Title *" name="title" placeholder="e.g. Software Developer" value={formData.title} onChange={handleInputChange} required />
                  <Input label="Location *" name="location" placeholder="e.g. San Francisco, CA" value={formData.location} onChange={handleInputChange} required />
                  <div>
                    <label className="text-footnote font-medium text-secondary-label mb-2 block">Experience Level *</label>
                    <select name="experience" value={formData.experience} onChange={handleInputChange} required className="w-full h-12 px-3 bg-tertiary-system bg-system border border-separator rounded-[var(--radius-md)] text-body text-label focus:outline-none focus:ring-2 focus:ring-link/30 focus:border-link appearance-none">
                      <option value="">Select experience level</option>
                      <option value="Entry Level">Entry Level (0-2 years)</option>
                      <option value="Mid Level">Mid Level (2-5 years)</option>
                      <option value="Senior Level">Senior Level (5-8 years)</option>
                      <option value="Lead Level">Lead Level (8+ years)</option>
                    </select>
                  </div>
                </div>

                <Input 
                  type="textarea"
                  label="Professional Bio *" 
                  name="bio" 
                  value={formData.bio} 
                  onChange={handleInputChange} 
                  required
                  className="min-h-[120px] resize-y"
                />

                <Input 
                  type="url" 
                  label="Portfolio/Website" 
                  name="portfolio" 
                  placeholder="https://yourportfolio.com" 
                  value={formData.portfolio} 
                  onChange={handleInputChange} 
                />
              </>
            )}

            {/* Files Tab */}
            {activeTab === 'files' && (
              <>
                {/* Resume */}
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-title-2 font-semibold text-label">Resume *</h3>
                    <Badge variant={formData.resume ? 'success' : 'outline'} size="sm">
                      {formData.resume ? 'Uploaded' : 'Required'}
                    </Badge>
                  </div>
                  <div className="border-2 border-dashed border-separator rounded-lg p-8 text-center">
                    {formData.resume ? (
                      <div className="space-y-4">
                        <div className="text-green-600 dark:text-green-400">
                          <svg className="w-12 h-12 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                          <p className="font-semibold">Resume uploaded successfully!</p>
                        </div>
                        <div className="flex gap-3 justify-center">
                          <Button variant="secondary" type="button" onClick={async () => {
                            try {
                              const { getResumeUrl } = await import('../services/profileService');
                              const url = await getResumeUrl(); if (url) window.open(url, '_blank'); else showNotification('Resume not found', 'error');
                            } catch { showNotification('Failed to load resume', 'error'); }
                          }}>
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                            View Resume
                          </Button>
                          <Button variant="primary" type="button">
                            <label className="cursor-pointer">Upload New Resume<input type="file" accept=".pdf" onChange={(e) => handleFileChange(e, 'resume')} className="hidden" /></label>
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div>
                        <svg className="w-12 h-12 mx-auto mb-4 text-tertiary-label" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
                        <p className="text-secondary-label mb-4">Upload your resume (PDF only)</p>
                        <Button type="button">
                          <label className="cursor-pointer">Choose Resume File<input type="file" accept=".pdf" onChange={(e) => handleFileChange(e, 'resume')} className="hidden" /></label>
                        </Button>
                      </div>
                    )}
                  </div>
                </div>

                <Separator className="my-6" />

                {/* Profile Picture */}
                <div>
                  <h3 className="text-title-2 font-semibold text-label mb-4">Profile Picture</h3>
                  <div className="border-2 border-dashed border-separator rounded-lg p-8 text-center">
                    {formData.profileImage ? (
                      <div className="space-y-4">
                        <img src={formData.profileImage} alt="Profile preview" className="w-24 h-24 rounded-full object-cover mx-auto border-4 border-system shadow-lg" />
                        <Button type="button" variant="primary">
                          <label className="cursor-pointer">Change Picture<input type="file" accept="image/*" onChange={(e) => handleFileChange(e, 'profileImage')} className="hidden" /></label>
                        </Button>
                      </div>
                    ) : (
                      <div>
                        <div className="w-20 h-20 bg-secondary-system-fill rounded-full mx-auto mb-4 flex items-center justify-center">
                          <svg className="w-8 h-8 text-tertiary-label" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                        </div>
                        <p className="text-secondary-label mb-4">Upload a professional profile picture</p>
                        <Button type="button" variant="secondary">
                          <label className="cursor-pointer">Choose Image<input type="file" accept="image/*" onChange={(e) => handleFileChange(e, 'profileImage')} className="hidden" /></label>
                        </Button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Skills */}
                <div>
                  <h3 className="text-title-2 font-semibold text-label mb-4">Skills</h3>
                  <div className="flex gap-2 mb-4">
                    <Input name="skillInput" placeholder="Add a skill" value={skillInput} onChange={(e) => setSkillInput(e.target.value)} className="flex-1" onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())} />
                    <Button type="button" onClick={addSkill} disabled={!skillInput.trim()}>Add</Button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {formData.skills.map(skill => (
                      <Badge key={skill} variant="outline" onRemove={() => removeSkill(skill)}>{skill}</Badge>
                    ))}
                  </div>
                </div>
              </>
            )}

            {/* Submit Button */}
            <div className="flex justify-center pt-6 border-t border-separator">
              <Button type="submit" className="min-w-[200px]" loading={isLoading}>
                {isLoading ? 'Updating...' : 'Update Profile'}
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Profile;