import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import { Button, Input, Card, CardContent } from '../components/ui';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    userType: 'jobSeeker',
    mobileNumber: '',
    company: ''
  });
  const [errors, setErrors] = useState({});
  
  const { register, isLoading } = useAuth();
  const navigate = useNavigate();

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    } else if (formData.name.trim().length < 5) {
      newErrors.name = 'Name must be at least 5 characters';
    } else if (formData.name.trim().length > 30) {
      newErrors.name = 'Name must not exceed 30 characters';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email address must be a valid value';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters';
    } else if (formData.password.length > 20) {
      newErrors.password = 'Password must not exceed 20 characters';
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    if (!formData.mobileNumber.trim()) {
      newErrors.mobileNumber = 'Mobile number is required';
    } else if (!/^\d{10}$/.test(formData.mobileNumber.trim())) {
      newErrors.mobileNumber = 'Mobile number must be exactly 10 digits';
    }

    if (formData.userType === 'employer' && !formData.company.trim()) {
      newErrors.company = 'Company name is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});

    if (!validateForm()) return;

    const result = await register(formData);

    if (result.success) {
      navigate('/login', {
        replace: true,
        state: { message: result.message || 'Registration successful! Please login with your credentials.' }
      });
    } else {
      if (result.fieldErrors) {
        setErrors(result.fieldErrors);
      } else {
        setErrors({ general: result.error });
      }
    }
  };

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    if (errors[e.target.name]) {
      setErrors(prev => ({ ...prev, [e.target.name]: '' }));
    }
  };

  const handleUserTypeChange = (e) => {
    setFormData(prev => ({ ...prev, userType: e.target.value, company: '' }));
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-system flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-md">
        <Card padding="lg" className="shadow-elevation-2">
          <CardContent className="pt-0 space-y-8">
            {/* Header */}
            <div className="text-center">
              <h1 className="text-headline font-semibold text-label mb-2">Join JobPortal</h1>
              <p className="text-body text-secondary-label">Create your account and start your journey</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Name Field */}
              <Input
                type="text"
                name="name"
                label="Full Name"
                placeholder="Enter your full name"
                value={formData.name}
                onChange={handleChange}
                error={errors.name}
              />

              {/* Email Field */}
              <Input
                type="email"
                name="email"
                label="Email Address"
                placeholder="Enter your email"
                value={formData.email}
                onChange={handleChange}
                error={errors.email}
              />

              {/* Mobile Number Field */}
              <Input
                type="tel"
                name="mobileNumber"
                label="Mobile Number"
                placeholder="Enter 10-digit mobile number"
                value={formData.mobileNumber}
                onChange={handleChange}
                error={errors.mobileNumber}
              />

              {/* Password Fields */}
              <div className="grid gap-4">
                <Input
                  type="password"
                  name="password"
                  label="Password"
                  placeholder="Create password"
                  value={formData.password}
                  onChange={handleChange}
                  error={errors.password}
                />
                <Input
                  type="password"
                  name="confirmPassword"
                  label="Confirm Password"
                  placeholder="Confirm password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  error={errors.confirmPassword}
                />
              </div>

              {/* User Type Selector */}
              <div>
                <label className="text-footnote font-medium text-secondary-label mb-2 block">Account Type</label>
                <div className="flex gap-2">
                  {['jobSeeker', 'employer', 'admin'].map(type => (
                    <label key={type} className="flex-1">
                      <input
                        type="radio"
                        name="userType"
                        value={type}
                        checked={formData.userType === type}
                        onChange={handleUserTypeChange}
                        className="sr-only"
                      />
                      <div className={`
                        w-full py-3 px-4 text-center text-callout font-medium rounded-[var(--radius-md)]
                        border-2 transition-colors duration-150 cursor-pointer
                        ${formData.userType === type
                          ? 'border-link bg-link/5 text-link'
                          : 'border-separator text-secondary-label hover:border-link/50 hover:bg-system-fill'
                        }
                      `}>
                        {type.charAt(0).toUpperCase() + type.slice(1)}
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              {/* Company Field (for employers) */}
              {formData.userType === 'employer' && (
                <Input
                  type="text"
                  name="company"
                  label="Company Name"
                  placeholder="Enter your company name"
                  value={formData.company}
                  onChange={handleChange}
                  error={errors.company}
                />
              )}

              {/* General Error Message */}
              {errors.general && (
                <div className="p-3 rounded-lg bg-destructive/10 text-destructive text-sm" role="alert">
                  <div className="flex items-center gap-2">
                    <svg className="w-5 h-5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" /></svg>
                    <span>{errors.general}</span>
                  </div>
                </div>
              )}

              {/* Register Button */}
              <Button type="submit" className="w-full" loading={isLoading}>
                {isLoading ? 'Creating Account...' : 'Create Account'}
              </Button>

              {/* Login Link */}
              <div className="text-center">
                <p className="text-body text-secondary-label">
                  Already have an account?{' '}
                  <Link to="/login" className="text-link hover:underline font-medium">Sign In</Link>
                </p>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Register;