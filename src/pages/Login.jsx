import React, { useState } from 'react';
import axios from 'axios';
import { Navigate, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import {
  Receipt,
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  ArrowRight,
  Briefcase,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui';

const Login = () => {
  const navigate = useNavigate();
  const { user, login } = useAuth();
  const [isRegister, setIsRegister] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'client',
  });

  const [loginData, setLoginData] = useState({
    email: '',
    password: '',
  });

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  const switchMode = (registerMode) => {
    setIsRegister(registerMode);
    setError('');
    setFieldErrors({});
  };

  const handleRegisterChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    if (error) setError('');
  };

  const handleLoginChange = (e) => {
    const { name, value } = e.target;
    setLoginData((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    if (error) setError('');
  };

  const validateRegisterForm = () => {
    const { name, email, password, confirmPassword } = formData;
    const errors = {};

    if (!name.trim()) errors.name = 'Full name is required';
    if (!email.trim()) errors.email = 'Email address is required';
    if (!password) errors.password = 'Password is required';
    else if (password.length < 6) errors.password = 'Password must be at least 6 characters';
    if (!confirmPassword) errors.confirmPassword = 'Please confirm your password';
    else if (password !== confirmPassword) errors.confirmPassword = 'Passwords do not match';

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const validateLoginForm = () => {
    const { email, password } = loginData;
    const errors = {};

    if (!email.trim()) errors.email = 'Email address is required';
    if (!password) errors.password = 'Password is required';

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!validateRegisterForm()) return;

    setIsLoading(true);
    setError('');

    try {
      const { name, email, password, role } = formData;
      const res = await axios.post(`${import.meta.env.VITE_API_URL}/auth/register`, {
        name,
        email,
        password,
        role,
      });

      const userData = {
        id: res.data.user.id,
        name: res.data.user.name,
        email: res.data.user.email,
        role: res.data.user.role,
      };

      localStorage.setItem('token', res.data.token);
      login(userData, res.data.token);
      toast.success('Account created successfully');
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!validateLoginForm()) return;

    setIsLoading(true);
    setError('');

    try {
      const { email, password } = loginData;
      const res = await axios.post(`${import.meta.env.VITE_API_URL}/auth/login`, {
        email,
        password,
      });

      const userData = {
        id: res.data.user.id,
        name: res.data.user.name,
        email: res.data.user.email,
        role: res.data.user.role,
      };

      localStorage.setItem('token', res.data.token);
      login(userData, res.data.token);
      toast.success(`Welcome back, ${userData.name}!`);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed. Please check your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-vh-100 row g-0">
      {/* Left Brand & Preview Panel (Desktop) */}
      <div
        className="d-none d-lg-flex col-lg-6 flex-column justify-content-between p-5 text-white"
        style={{
          background: 'linear-gradient(145deg, #0b163b 0%, #152b69 55%, #1d4ed8 100%)',
        }}
      >
        {/* Brand */}
        <div className="d-flex align-items-center gap-2">
          <span
            className="d-inline-flex align-items-center justify-content-center rounded-3"
            style={{ width: 38, height: 38, backgroundColor: '#2563eb' }}
          >
            <Briefcase size={20} className="text-white" />
          </span>
          <div>
            <div className="fw-bold fs-6 lh-sm">Billing Management System</div>
            <div className="text-white-50" style={{ fontSize: '0.75rem' }}>
              Multi-Branch Operations
            </div>
          </div>
        </div>

        {/* Center Preview & Headline */}
        <div className="my-auto py-4" style={{ maxWidth: 480 }}>
          <div
            className="rounded-4 p-3 mb-4"
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.08)',
              border: '1px solid rgba(255, 255, 255, 0.14)',
              backdropFilter: 'blur(8px)',
            }}
          >
            <div className="d-flex justify-content-between align-items-center mb-3 pb-2 border-bottom border-white border-opacity-10">
              <span className="small fw-semibold">Workspace Overview</span>
              <span className="badge bg-primary bg-opacity-75">Live Sync</span>
            </div>
            <div className="row g-2 mb-3">
              {['Companies', 'Branches', 'Clients', 'Invoices'].map((label) => (
                <div key={label} className="col-6">
                  <div
                    className="p-2 rounded-3"
                    style={{ backgroundColor: 'rgba(255,255,255,0.06)' }}
                  >
                    <div className="text-white-50" style={{ fontSize: '0.72rem' }}>
                      {label}
                    </div>
                    <div
                      className="rounded mt-2"
                      style={{ height: 8, width: '60%', backgroundColor: 'rgba(255,255,255,0.28)' }}
                    />
                  </div>
                </div>
              ))}
            </div>
            <div className="d-flex align-items-end gap-2" style={{ height: 52 }}>
              {[35, 52, 44, 70, 58, 86, 74].map((h, i) => (
                <div
                  key={i}
                  className="flex-grow-1 rounded-top"
                  style={{
                    height: `${h}%`,
                    backgroundColor: i === 5 ? '#60a5fa' : 'rgba(147, 197, 253, 0.45)',
                  }}
                />
              ))}
            </div>
          </div>

          <h2 className="h3 fw-bold mb-2 text-white">
            Streamline Your Billing &amp; Business Operations.
          </h2>
          <p className="text-white-50 small mb-0">
            Manage multi-branch companies, track products, manage clients, and generate
            GST-compliant invoices from one central platform.
          </p>
        </div>

        {/* Footer Note */}
        <div className="d-flex align-items-center gap-2 small text-white-50">
          <ShieldCheck size={16} />
          <span>Protected with JWT authentication</span>
        </div>
      </div>

      {/* Right Auth Form Panel */}
      <div
        className="col-12 col-lg-6 d-flex flex-column justify-content-between p-3 p-sm-4 p-md-5"
        style={{ backgroundColor: '#f8fafc' }}
      >
        <div className="d-flex justify-content-end small text-muted">
          {isRegister ? (
            <span>
              Already have an account?{' '}
              <button
                type="button"
                className="btn btn-link p-0 text-decoration-none fw-semibold small"
                onClick={() => switchMode(false)}
              >
                Sign in
              </button>
            </span>
          ) : (
            <span>
              Don&apos;t have an account?{' '}
              <button
                type="button"
                className="btn btn-link p-0 text-decoration-none fw-semibold small"
                onClick={() => switchMode(true)}
              >
                Sign up
              </button>
            </span>
          )}
        </div>

        <div className="mx-auto w-100 my-auto py-3" style={{ maxWidth: 420 }}>
          <div className="text-center mb-4">
            <div
              className="d-inline-flex align-items-center justify-content-center rounded-3 mb-2 shadow-sm"
              style={{ width: 44, height: 44, backgroundColor: 'var(--color-navy)' }}
            >
              <Receipt size={22} className="text-white" />
            </div>
            <h1 className="h4 fw-bold text-navy mb-1">Billing Management System</h1>
            <p className="text-muted small mb-0">
              {isRegister
                ? 'Create your account to get started.'
                : 'Welcome back! Please enter your details to sign in.'}
            </p>
          </div>

          <div className="ui-card p-4 shadow-sm">
            {/* Pill Segmented Toggle */}
            <div
              className="d-flex p-1 rounded-pill mb-4"
              style={{ backgroundColor: '#f1f5f9' }}
              role="group"
              aria-label="Authentication mode"
            >
              <button
                type="button"
                className={`btn btn-sm flex-fill rounded-pill fw-semibold ${
                  !isRegister ? 'btn-accent shadow-sm' : 'btn-link text-secondary text-decoration-none'
                }`}
                onClick={() => switchMode(false)}
              >
                Sign In
              </button>
              <button
                type="button"
                className={`btn btn-sm flex-fill rounded-pill fw-semibold ${
                  isRegister ? 'btn-accent shadow-sm' : 'btn-link text-secondary text-decoration-none'
                }`}
                onClick={() => switchMode(true)}
              >
                Register
              </button>
            </div>

            {error && (
              <div className="alert alert-danger alert-dismissible fade show py-2 small" role="alert">
                {error}
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setError('')}
                  aria-label="Close"
                />
              </div>
            )}

            {isRegister ? (
              <form onSubmit={handleRegister} noValidate>
                <div className="mb-3">
                  <label htmlFor="name" className="form-label fw-medium small">
                    Full Name <span className="text-danger">*</span>
                  </label>
                  <div className="input-group">
                    <span className="input-group-text bg-white text-muted">
                      <User size={16} />
                    </span>
                    <input
                      id="name"
                      name="name"
                      type="text"
                      className={`form-control ${fieldErrors.name ? 'is-invalid' : ''}`}
                      value={formData.name}
                      onChange={handleRegisterChange}
                      placeholder="Enter full name"
                      required
                    />
                  </div>
                  {fieldErrors.name && (
                    <div className="invalid-feedback d-block">{fieldErrors.name}</div>
                  )}
                </div>

                <div className="mb-3">
                  <label htmlFor="email" className="form-label fw-medium small">
                    Email Address <span className="text-danger">*</span>
                  </label>
                  <div className="input-group">
                    <span className="input-group-text bg-white text-muted">
                      <Mail size={16} />
                    </span>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      className={`form-control ${fieldErrors.email ? 'is-invalid' : ''}`}
                      value={formData.email}
                      onChange={handleRegisterChange}
                      placeholder="you@example.com"
                      required
                    />
                  </div>
                  {fieldErrors.email && (
                    <div className="invalid-feedback d-block">{fieldErrors.email}</div>
                  )}
                </div>

                <div className="mb-3">
                  <label htmlFor="password" className="form-label fw-medium small">
                    Password <span className="text-danger">*</span>
                  </label>
                  <div className="input-group">
                    <span className="input-group-text bg-white text-muted">
                      <Lock size={16} />
                    </span>
                    <input
                      id="password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      className={`form-control ${fieldErrors.password ? 'is-invalid' : ''}`}
                      value={formData.password}
                      onChange={handleRegisterChange}
                      placeholder="Minimum 6 characters"
                      required
                    />
                    <button
                      type="button"
                      className="btn btn-outline-secondary border-start-0"
                      onClick={() => setShowPassword((p) => !p)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                  {fieldErrors.password && (
                    <div className="invalid-feedback d-block">{fieldErrors.password}</div>
                  )}
                </div>

                <div className="mb-3">
                  <label htmlFor="confirmPassword" className="form-label fw-medium small">
                    Confirm Password <span className="text-danger">*</span>
                  </label>
                  <div className="input-group">
                    <span className="input-group-text bg-white text-muted">
                      <Lock size={16} />
                    </span>
                    <input
                      id="confirmPassword"
                      name="confirmPassword"
                      type={showConfirmPassword ? 'text' : 'password'}
                      className={`form-control ${fieldErrors.confirmPassword ? 'is-invalid' : ''}`}
                      value={formData.confirmPassword}
                      onChange={handleRegisterChange}
                      placeholder="Re-enter password"
                      required
                    />
                    <button
                      type="button"
                      className="btn btn-outline-secondary border-start-0"
                      onClick={() => setShowConfirmPassword((p) => !p)}
                      aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                    >
                      {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                  {fieldErrors.confirmPassword && (
                    <div className="invalid-feedback d-block">{fieldErrors.confirmPassword}</div>
                  )}
                </div>

                <div className="mb-3">
                  <label htmlFor="role" className="form-label fw-medium small">
                    Role <span className="text-danger">*</span>
                  </label>
                  <select
                    id="role"
                    name="role"
                    className="form-select"
                    value={formData.role}
                    onChange={handleRegisterChange}
                    required
                  >
                    <option value="client">Client</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>

                <Button type="submit" variant="accent" className="w-100 mt-2" loading={isLoading}>
                  {isLoading ? 'Creating account...' : 'Create Account'}
                  {!isLoading && <ArrowRight size={16} className="ms-1" />}
                </Button>
              </form>
            ) : (
              <form onSubmit={handleLogin} noValidate>
                <div className="mb-3">
                  <label htmlFor="loginEmail" className="form-label fw-medium small">
                    Email Address <span className="text-danger">*</span>
                  </label>
                  <div className="input-group">
                    <span className="input-group-text bg-white text-muted">
                      <Mail size={16} />
                    </span>
                    <input
                      id="loginEmail"
                      name="email"
                      type="email"
                      className={`form-control ${fieldErrors.email ? 'is-invalid' : ''}`}
                      value={loginData.email}
                      onChange={handleLoginChange}
                      placeholder="you@example.com"
                      required
                    />
                  </div>
                  {fieldErrors.email && (
                    <div className="invalid-feedback d-block">{fieldErrors.email}</div>
                  )}
                </div>

                <div className="mb-3">
                  <label htmlFor="loginPassword" className="form-label fw-medium small">
                    Password <span className="text-danger">*</span>
                  </label>
                  <div className="input-group">
                    <span className="input-group-text bg-white text-muted">
                      <Lock size={16} />
                    </span>
                    <input
                      id="loginPassword"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      className={`form-control ${fieldErrors.password ? 'is-invalid' : ''}`}
                      value={loginData.password}
                      onChange={handleLoginChange}
                      placeholder="Enter your password"
                      required
                    />
                    <button
                      type="button"
                      className="btn btn-outline-secondary border-start-0"
                      onClick={() => setShowPassword((p) => !p)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                  {fieldErrors.password && (
                    <div className="invalid-feedback d-block">{fieldErrors.password}</div>
                  )}
                </div>

                <Button type="submit" variant="accent" className="w-100 mt-2" loading={isLoading}>
                  {isLoading ? 'Signing in...' : 'Sign In'}
                  {!isLoading && <ArrowRight size={16} className="ms-1" />}
                </Button>
              </form>
            )}
          </div>
        </div>

        <div className="text-center text-muted" style={{ fontSize: '0.75rem' }}>
          Billing Management System · Secure Access
        </div>
      </div>
    </div>
  );
};

export default Login;
