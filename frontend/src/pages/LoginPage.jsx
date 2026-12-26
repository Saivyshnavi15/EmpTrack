import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { AlertCircle, BarChart3, Eye, EyeOff, Lock, Mail, ShieldCheck, Users } from 'lucide-react';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import Logo from '../components/Logo';
import { extractApiError } from '../utils/formatters';
import { isValidEmail } from '../utils/validators';

export default function LoginPage() {
  const { isAuthenticated, isAdmin, login, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!authLoading && isAuthenticated) {
    return <Navigate to={isAdmin ? '/admin/dashboard' : '/employee/dashboard'} replace />;
  }

  const validate = () => {
    const next = {};
    if (!email.trim()) {
      next.email = 'Email address is required.';
    } else if (!isValidEmail(email)) {
      next.email = 'Please enter a valid email address.';
    }
    if (!password) {
      next.password = 'Password is required.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      const user = await login(email.trim(), password);
      toast.success(`Welcome back, ${user.fullName || user.email}!`);
      if (user.role === 'ADMIN') {
        navigate('/admin/dashboard', { replace: true });
      } else {
        navigate('/employee/dashboard', { replace: true });
      }
    } catch (error) {
      const message = extractApiError(error, 'Invalid email or password. Please try again.');
      setServerError(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="login-page">
      {/* Left Brand Hero */}
      <section className="login-hero" aria-label="EmpTrack overview">
        <Logo light />

        <div className="login-hero-content">
          <h1 className="login-hero-title">Simplify Your Workforce Management</h1>
          <p className="login-hero-desc">
            Centralize employee records, departments, compensation analytics, and secure self-service
            access inside one reliable, role-protected HR platform.
          </p>

          <div className="login-feature-list">
            <div className="login-feature-item">
              <span className="login-feature-dot">
                <Users size={15} />
              </span>
              Complete employee lifecycle &amp; department directory
            </div>
            <div className="login-feature-item">
              <span className="login-feature-dot">
                <BarChart3 size={15} />
              </span>
              Real-time MySQL salary &amp; workforce analytics in INR
            </div>
            <div className="login-feature-item">
              <span className="login-feature-dot">
                <ShieldCheck size={15} />
              </span>
              HttpOnly JWT cookies, CSRF protection &amp; strict RBAC
            </div>
          </div>

          {/* Clean geometric HR dashboard illustration */}
          <div className="login-illustration" aria-hidden="true">
            <svg viewBox="0 0 420 120" width="100%" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect x="6" y="10" width="124" height="100" rx="10" fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.1)" />
              <circle cx="34" cy="36" r="12" fill="#2563EB" />
              <rect x="54" y="28" width="60" height="7" rx="3.5" fill="rgba(255,255,255,0.75)" />
              <rect x="54" y="40" width="40" height="5" rx="2.5" fill="rgba(255,255,255,0.3)" />
              <rect x="20" y="64" width="96" height="6" rx="3" fill="rgba(255,255,255,0.15)" />
              <rect x="20" y="64" width="70" height="6" rx="3" fill="#10B981" />
              <rect x="20" y="80" width="96" height="6" rx="3" fill="rgba(255,255,255,0.15)" />
              <rect x="20" y="80" width="52" height="6" rx="3" fill="#2563EB" />

              <rect x="148" y="10" width="266" height="100" rx="10" fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.1)" />
              <rect x="166" y="26" width="84" height="7" rx="3.5" fill="rgba(255,255,255,0.6)" />
              <rect x="166" y="70" width="24" height="26" rx="4" fill="rgba(37,99,235,0.65)" />
              <rect x="202" y="56" width="24" height="40" rx="4" fill="rgba(37,99,235,0.85)" />
              <rect x="238" y="46" width="24" height="50" rx="4" fill="#10B981" />
              <rect x="274" y="62" width="24" height="34" rx="4" fill="rgba(37,99,235,0.75)" />
              <rect x="310" y="38" width="24" height="58" rx="4" fill="#10B981" />
              <rect x="346" y="50" width="24" height="46" rx="4" fill="rgba(37,99,235,0.9)" />
              <rect x="382" y="32" width="16" height="64" rx="4" fill="#3B82F6" />
            </svg>
          </div>
        </div>

        <div className="login-hero-footer">
          © {new Date().getFullYear()} EmpTrack Workforce Suite • Built with React, Spring Boot &amp; MySQL
        </div>
      </section>

      {/* Right Login Form */}
      <section className="login-panel">
        <div className="login-card">
          <div className="login-mobile-brand">
            <Logo />
          </div>

          <h2 className="login-card-title">Welcome Back</h2>
          <p className="login-card-subtitle">Sign in to your EmpTrack account</p>

          {serverError && (
            <div className="alert-box alert-error mb-4" role="alert">
              <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>{serverError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-group mb-4">
              <label htmlFor="login-email" className="form-label">
                Email Address
              </label>
              <div className="input-with-icon">
                <span className="input-icon-left">
                  <Mail size={16} />
                </span>
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@company.com"
                  className={`form-input ${errors.email ? 'invalid' : ''}`}
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errors.email) setErrors((prev) => ({ ...prev, email: '' }));
                  }}
                />
              </div>
              {errors.email && <span className="form-error">{errors.email}</span>}
            </div>

            <div className="form-group mb-6">
              <label htmlFor="login-password" className="form-label">
                Password
              </label>
              <div className="input-with-icon">
                <span className="input-icon-left">
                  <Lock size={16} />
                </span>
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  style={{ paddingRight: 42 }}
                  className={`form-input ${errors.password ? 'invalid' : ''}`}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errors.password) setErrors((prev) => ({ ...prev, password: '' }));
                  }}
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
              {errors.password && <span className="form-error">{errors.password}</span>}
            </div>

            <button type="submit" className="btn btn-primary w-full" disabled={submitting} style={{ padding: '11px 16px' }}>
              {submitting ? (
                <>
                  <span className="spinner" />
                  Signing in…
                </>
              ) : (
                'Sign In'
              )}
            </button>
          </form>

          <div className="login-security-note">
            <ShieldCheck size={16} color="#10B981" style={{ flexShrink: 0 }} />
            <span>Your role is identified automatically from your verified account.</span>
          </div>
        </div>
      </section>
    </div>
  );
}
