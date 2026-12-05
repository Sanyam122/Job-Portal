import { useState, useEffect } from 'react';
import httpClient from '../config/httpClient';
import { API_ENDPOINTS } from '../config/api';
import { AuthContext } from './AuthContext';

const DUMMY_USERS = {
  employers: [
    {
      id: 1,
      email: 'employer@company.com',
      password: 'employer123',
      name: 'John Smith',
      company: 'Tech Solutions Inc.',
      role: 'employer'
    },
    {
      id: 2,
      email: 'hr@startup.com',
      password: 'hr123',
      name: 'Sarah Johnson',
      company: 'Innovation Startup',
      role: 'employer'
    }
  ],
  jobSeekers: [
    {
      id: 3,
      email: 'jobseeker@email.com',
      password: 'jobseeker123',
      name: 'Alex Brown',
      title: 'Software Developer',
      phone: '+1 (555) 123-4567',
      location: 'San Francisco, CA',
      bio: 'Experienced full-stack developer with 5 years in React and Node.js',
      skills: ['JavaScript', 'React', 'Node.js', 'Python', 'AWS'],
      experience: '5 years',
      portfolio: 'https://alexbrown.dev',
      profileImage: null,
      resume: 'data:application/pdf;base64,JVBERi0xLjcKMSAwIG9iago8PAovVHlwZSAvQ2F0YWxvZwovUGFnZXMgMiAwIFIKPj4KZW5kb2JqCjIgMCBvYmoKPDwKL1R5cGUgL1BhZ2UvUGFyZW50IDIgMCBSCi9NZWRpYUJveCBbIDAgMCA2MTIgNzkyIF0KL0NvbnRlbnRzIDQgMCBSCj4+CmVuZG9iago0IDAgb2JqCjw8Ci9MZW5ndGggNDQKPj4Kc3RyZWFtCkJUCi9GMSAyNCBUZgoxMDAgNzAwIFRkCihTYW1wbGUgUmVzdW1lKSBUagpFVAplbmRzdHJlYW0KZW5kb2JqCnhyZWYKMCA1CjAwMDAwMDAwMDAgNjU1MzUgZiAKMDAwMDAwMDAwOSAwMDAwMCBuIAowMDAwMDAwMDU4IDAwMDAwIG4gCjAwMDAwMDAxMTUgMDAwMDAwIG4gCjAwMDAwMDAyMTAgMDAwMDAgbiAKdHJhaWxlcgo8PAovU2l6ZSA1Ci9Sb290IDEgMCBSCj4+CnN0YXJ0eHJlZgozMDUKJSVFT0YK',
      workHistory: [
        {
          id: 1,
          company: 'Tech Solutions Inc.',
          position: 'Senior Software Developer',
          startDate: '2020-01',
          endDate: '',
          current: true,
          description: 'Led development of scalable web applications using React and Node.js. Managed a team of 3 developers.'
        }
      ],
      education: [
        {
          id: 1,
          degree: 'Bachelor of Science in Computer Science',
          institution: 'University of California, Berkeley',
          year: '2018',
          description: 'Focused on software engineering and web technologies'
        }
      ],
      profileComplete: true,
      role: 'jobSeeker'
    },
    {
      id: 4,
      email: 'candidate@email.com',
      password: 'candidate123',
      name: 'Emma Davis',
      title: 'Product Manager',
      phone: '+1 (555) 234-5678',
      location: 'New York, NY',
      bio: 'Strategic product manager with experience in agile development and market analysis',
      skills: ['Product Strategy', 'Agile', 'Analytics', 'Leadership', 'Market Research'],
      experience: '7 years',
      portfolio: 'https://emma-davis.com',
      profileImage: null,
      resume: null,
      workHistory: [
        {
          id: 1,
          company: 'Innovation Startup',
          position: 'Product Manager',
          startDate: '2021-03',
          endDate: '',
          current: true,
          description: 'Managing product roadmap and working with cross-functional teams to deliver user-centered solutions.'
        }
      ],
      education: [
        {
          id: 1,
          degree: 'Master of Business Administration',
          institution: 'Stanford University',
          year: '2020',
          description: 'Specialized in technology management and product development'
        }
      ],
      profileComplete: true,
      role: 'jobSeeker'
    }
  ]
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const savedUser = localStorage.getItem('jobPortalUser');
    const savedToken = localStorage.getItem('authToken');

    if (savedUser && savedToken) {
      try {
        const parsedUser = JSON.parse(savedUser);

        if (parsedUser.email && !parsedUser.email.includes('@')) {
          console.warn('[Auth] Detected invalid cached user data. Clearing localStorage...');
          localStorage.removeItem('jobPortalUser');
          localStorage.removeItem('authToken');
          setIsLoading(false);
          return;
        }

        setUser(parsedUser);
      } catch (error) {
        console.error('Error loading saved user:', error);
        localStorage.removeItem('jobPortalUser');
        localStorage.removeItem('authToken');
      }
    }
    setIsLoading(false);
  }, []);

  useEffect(() => {
    if (user) {
      localStorage.setItem('jobPortalUser', JSON.stringify(user));
    } else {
      localStorage.removeItem('jobPortalUser');
      localStorage.removeItem('authToken');
    }
  }, [user]);

  const login = async (email, password, userType) => {
    setIsLoading(true);

    try {
      if (import.meta.env.DEV) console.log('[Auth] Attempting login with:', { email: email?.replace(/(.{2}).*(@.*)/, '$1***$2'), userType });

      const response = await httpClient.post(API_ENDPOINTS.LOGIN, {
        username: email,
        password: password
      });

      if (import.meta.env.DEV) console.log('[Auth] Login response:', response.data);

      if (response.data && response.data.jwtToken) {
        const { jwtToken, user: userData, _message } = response.data;

        localStorage.setItem('authToken', jwtToken);

        const normalizeRole = (backendRole) => {
          switch (backendRole) {
            case 'ROLE_EMPLOYER': return 'employer';
            case 'ROLE_JOB_SEEKER': return 'jobSeeker';
            case 'ROLE_ADMIN': return 'admin';
            default: return backendRole;
          }
        };

        const userWithRole = {
          ...userData,
          id: userData.userId,
          phone: userData.mobileNumber,
          role: normalizeRole(userData.role),
          profileComplete: false,
          companyId: userData.companyId
        };

        if (import.meta.env.DEV) console.log('[Auth] Login successful, user:', { ...userWithRole, email: userWithRole.email?.replace(/(.{2}).*(@.*)/, '$1***$2') });

        if (userData.role === 'ROLE_JOB_SEEKER') {
          try {
            const { getProfile } = await import('../services/profileService');
            const profileData = await getProfile();

            const isComplete = !!(
              profileData &&
              profileData.jobTitle &&
              profileData.location &&
              profileData.experienceLevel &&
              profileData.professionalBio &&
              profileData.profilePictureName &&
              profileData.resumeName
            );

            userWithRole.profileComplete = isComplete;
            if (import.meta.env.DEV) console.log('[Auth] Profile completeness checked:', isComplete);
          } catch (error) {
            if (import.meta.env.DEV) console.warn('[Auth] Profile not found or error fetching, defaulting to incomplete:', error.message);
            userWithRole.profileComplete = false;
          }
        } else {
          userWithRole.profileComplete = true;
        }

        setUser(userWithRole);
        setIsLoading(false);
        return { success: true, user: userWithRole };
      } else {
        console.error('[Auth] Invalid response - missing jwtToken');
        setIsLoading(false);
        return { success: false, error: 'Invalid response from server' };
      }
    } catch (error) {
      setIsLoading(false);
      console.error('[Auth] Login error:', error);

      if (error.response) {
        const errorMessage = error.response.data?.message
          || error.response.data?.error
          || `Authentication failed (${error.response.status})`;

        console.error('[Auth] Server error:', {
          status: error.response.status,
          data: error.response.data
        });

        return {
          success: false,
          error: errorMessage
        };
      } else if (error.request) {
        console.error('[Auth] No response from server');
        return {
          success: false,
          error: 'Cannot connect to server. Please check if backend is running on http://localhost:8080'
        };
      } else {
        console.error('[Auth] Unexpected error:', error.message);
        return {
          success: false,
          error: 'An unexpected error occurred: ' + error.message
        };
      }
    }
  };

  const register = async (userData) => {
    setIsLoading(true);

    try {
      if (import.meta.env.DEV) console.log('[Auth] Attempting registration with:', {
        name: userData.name,
        email: userData.email?.replace(/(.{2}).*(@.*)/, '$1***$2'),
        mobileNumber: userData.mobileNumber
      });

      const response = await httpClient.post(API_ENDPOINTS.REGISTER, {
        name: userData.name,
        email: userData.email,
        mobileNumber: userData.mobileNumber,
        password: userData.password
      });

      if (import.meta.env.DEV) console.log('[Auth] Registration response:', response.data);

      setIsLoading(false);

      const successMessage = typeof response.data === 'string'
        ? response.data
        : (response.data?.message || 'Registration successful! You can now login.');

      return {
        success: true,
        message: successMessage,
        data: response.data
      };

    } catch (error) {
      setIsLoading(false);
      console.error('[Auth] Registration error:', error);

      if (error.response) {
        console.error('[Auth] Server error:', {
          status: error.response.status,
          data: error.response.data
        });

        const errorData = error.response.data;

        if (errorData && typeof errorData === 'object' && !errorData.message) {
          return {
            success: false,
            fieldErrors: errorData
          };
        }

        const errorMessage = errorData?.message
          || errorData?.error
          || (typeof errorData === 'string' ? errorData : null)
          || `Registration failed (${error.response.status})`;

        return {
          success: false,
          error: errorMessage
        };
      } else if (error.request) {
        console.error('[Auth] No response from server');
        return {
          success: false,
          error: 'Cannot connect to server. Please check if backend is running on http://localhost:8080'
        };
      } else {
        console.error('[Auth] Unexpected error:', error.message);
        return {
          success: false,
          error: 'An unexpected error occurred: ' + error.message
        };
      }
    }
  };

  const updateProfile = async (profileData) => {
    if (!user) {
      return { success: false, error: 'No user logged in' };
    }

    setIsLoading(true);

    try {
      await new Promise(resolve => setTimeout(resolve, 1000));

      const updatedUser = {
        ...user,
        ...profileData,
        updatedAt: new Date().toISOString()
      };

      if (user.role === 'employer') {
        const userIndex = DUMMY_USERS.employers.findIndex(u => u.id === user.id);
        if (userIndex !== -1) {
          DUMMY_USERS.employers[userIndex] = { ...DUMMY_USERS.employers[userIndex], ...updatedUser };
        }
      } else if (user.role === 'jobSeeker') {
        const userIndex = DUMMY_USERS.jobSeekers.findIndex(u => u.id === user.id);
        if (userIndex !== -1) {
          DUMMY_USERS.jobSeekers[userIndex] = { ...DUMMY_USERS.jobSeekers[userIndex], ...updatedUser };
        }
      }

      setUser(updatedUser);
      setIsLoading(false);
      return { success: true, user: updatedUser };
    } catch (error) {
      setIsLoading(false);
      console.error('Failed to update profile:', error);
      return { success: false, error: 'Failed to update profile' };
    }
  };

  const updateProfileComplete = (isComplete) => {
    if (user) {
      const updatedUser = {
        ...user,
        profileComplete: isComplete
      };
      setUser(updatedUser);
      if (import.meta.env.DEV) console.log('[Auth] Updated profileComplete to:', isComplete);
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('authToken');
    localStorage.removeItem('jobPortalUser');
  };

  const value = {
    user,
    isLoading,
    login,
    register,
    updateProfile,
    updateProfileComplete,
    logout,
    isAuthenticated: !!user,
    isEmployer: user?.role === 'employer',
    isJobSeeker: user?.role === 'jobSeeker',
    isAdmin: user?.role === 'admin'
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};