import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from '../context/useAuth';
import { Button, Input, Card, CardContent, Separator } from "../components/ui";

const Login = () => {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    userType: "jobSeeker",
  });
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [showDemoCredentials, setShowDemoCredentials] = useState(false);

  const { login, isLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || "/";

  useEffect(() => {
    if (location.state?.message) {
      setSuccessMessage(location.state.message);
      setTimeout(() => {
        window.history.replaceState({}, document.title);
      }, 100);
    }
  }, [location]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const result = await login(
      formData.email,
      formData.password,
      formData.userType
    );

    if (result.success) {
      navigate(from, { replace: true });
    } else {
      setError(result.error);
    }
  };

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const fillDemoCredentials = (type) => {
    if (type === "employer") {
      setFormData({ email: "sanjana@gmail.com", password: "EazyBytes@1803", userType: "employer" });
    } else if (type === "admin") {
      setFormData({ email: "admin@gmail.com", password: "EazyBytes@1803", userType: "admin" });
    } else {
      setFormData({ email: "john@gmail.com", password: "EazyBytes@1803", userType: "jobSeeker" });
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-system flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-md">
        <Card padding="lg" className="shadow-elevation-2">
          <CardContent className="pt-0 space-y-8">
            {/* Header */}
            <div className="text-center">
              <h1 className="text-headline font-semibold text-label mb-2">Welcome Back</h1>
              <p className="text-body text-secondary-label">Sign in to your JobPortal account</p>
            </div>

            {/* Demo Credentials Toggle */}
            <div className="space-y-3">
              <Button
                variant="secondary"
                className="w-full"
                onClick={() => setShowDemoCredentials(!showDemoCredentials)}
              >
                {showDemoCredentials ? "Hide" : "Show"} Demo Credentials
              </Button>

              {showDemoCredentials && (
                <div className="space-y-2 p-3 rounded-lg bg-secondary-system-fill">
                  <p className="text-caption-1 font-medium text-secondary-label">Try these demo accounts:</p>
                  <Button variant="ghost" className="w-full justify-start text-left" onClick={() => fillDemoCredentials("jobSeeker")}>
                    <div className="flex flex-col">
                      <span className="font-medium text-link">Job Seeker</span>
                      <span className="text-caption-1 text-tertiary-label">john@gmail.com / EazyBytes@1803</span>
                    </div>
                  </Button>
                  <Button variant="ghost" className="w-full justify-start text-left" onClick={() => fillDemoCredentials("employer")}>
                    <div className="flex flex-col">
                      <span className="font-medium text-link">Employer</span>
                      <span className="text-caption-1 text-tertiary-label">sanjana@gmail.com / EazyBytes@1803</span>
                    </div>
                  </Button>
                  <Button variant="ghost" className="w-full justify-start text-left" onClick={() => fillDemoCredentials("admin")}>
                    <div className="flex flex-col">
                      <span className="font-medium text-link">Admin</span>
                      <span className="text-caption-1 text-tertiary-label">admin@gmail.com / EazyBytes@1803</span>
                    </div>
                  </Button>
                </div>
              )}
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Email Field */}
              <Input
                type="email"
                name="email"
                label="Email Address"
                placeholder="Enter your email"
                value={formData.email}
                onChange={handleChange}
                required
              />

              {/* Password Field */}
              <Input
                type="password"
                name="password"
                label="Password"
                placeholder="Enter your password"
                value={formData.password}
                onChange={handleChange}
                required
              />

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
                        onChange={handleChange}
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

              {/* Success Message */}
              {successMessage && (
                <div className="p-3 rounded-lg bg-green-500/10 text-green-600 dark:bg-green-500/10 dark:text-green-400 text-sm">
                  <div className="flex items-center gap-2">
                    <svg className="w-5 h-5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
                    <span>{successMessage}</span>
                  </div>
                </div>
              )}

              {/* Error Message */}
              {error && (
                <div className="p-3 rounded-lg bg-destructive/10 text-destructive text-sm" role="alert">
                  <div className="flex items-center gap-2">
                    <svg className="w-5 h-5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" /></svg>
                    <span>{error}</span>
                  </div>
                </div>
              )}

              {/* Login Button */}
              <Button type="submit" className="w-full" loading={isLoading}>
                {isLoading ? 'Signing In...' : 'Sign In'}
              </Button>

              {/* Register Link */}
              <div className="text-center">
                <p className="text-body text-secondary-label">
                  Don't have an account?{' '}
                  <Link to="/register" className="text-link hover:underline font-medium">Create Account</Link>
                </p>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Login;