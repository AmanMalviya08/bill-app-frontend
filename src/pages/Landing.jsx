import React from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  Building2,
  Users,
  FileText,
  BarChart3,
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const FEATURES = [
  {
    title: 'Multi-Company & Branch Management',
    description:
      'Organize businesses, branches, categories, and product catalogs in one structured workspace.',
    icon: <Building2 size={22} style={{ color: '#2563eb' }} />,
    bg: '#eff6ff',
  },
  {
    title: 'Client & Product Catalogs',
    description:
      'Manage regular and one-time client profiles, custom discounts, GST rates, and service pricing.',
    icon: <Users size={22} style={{ color: '#16a34a' }} />,
    bg: '#f0fdf4',
  },
  {
    title: 'Smart Invoice Generation',
    description:
      'Create, edit, print, and export GST-ready invoices with real-time payment status tracking.',
    icon: <FileText size={22} style={{ color: '#d97706' }} />,
    bg: '#fffbeb',
  },
  {
    title: 'Analytics & Financial Reports',
    description:
      'Monitor branch revenue, payment collection rates, top clients, and category performance.',
    icon: <BarChart3 size={22} style={{ color: '#0284c7' }} />,
    bg: '#f0f9ff',
  },
];

const Landing = () => {
  const { user } = useAuth();
  const primaryTarget = user ? '/companies' : '/login';

  return (
    <div className="min-vh-100 d-flex flex-column" style={{ backgroundColor: 'var(--bg-page)' }}>
      {/* Top Navbar */}
      <header className="bg-white border-bottom sticky-top">
        <div
          className="d-flex align-items-center justify-content-between px-3 py-3"
          style={{ maxWidth: '1280px', margin: '0 auto' }}
        >
          <Link to="/" className="d-flex align-items-center gap-2 text-decoration-none">
            <span
              className="d-inline-flex align-items-center justify-content-center rounded-2"
              style={{ width: 34, height: 34, backgroundColor: '#2563eb' }}
            >
              <Briefcase size={18} className="text-white" />
            </span>
            <span className="fw-bold text-navy fs-6">Billing Management System</span>
          </Link>

          <nav className="d-none d-md-flex align-items-center gap-4 small fw-medium">
            <a href="#features" className="text-secondary text-decoration-none">
              Features
            </a>
            <a href="#workflow" className="text-secondary text-decoration-none">
              Workflow
            </a>
          </nav>

          <div className="d-flex align-items-center gap-2">
            <Link to="/login" className="btn btn-outline-secondary btn-sm px-3 touch-target">
              {user ? 'Account' : 'Login'}
            </Link>
            <Link to={primaryTarget} className="btn btn-accent btn-sm px-3 touch-target">
              {user ? 'Open Dashboard' : 'Get Started'}
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-navy-gradient py-5 px-3">
        <div className="py-3 py-md-4" style={{ maxWidth: '1280px', margin: '0 auto' }}>
          <div className="row align-items-center g-4">
            <div className="col-12 col-lg-6">
              <div
                className="d-inline-flex align-items-center gap-2 px-3 py-1 rounded-pill small mb-3"
                style={{ backgroundColor: 'rgba(255,255,255,0.14)' }}
              >
                <ShieldCheck size={15} />
                <span>Role-Based Billing &amp; Branch Operations</span>
              </div>
              <h1 className="display-6 fw-bold mb-3 text-white">
                Billing &amp; Operations Management for Growing Businesses
              </h1>
              <p className="lead text-white-50 mb-4 fs-6">
                Manage companies, branches, clients, product catalogs, and GST invoices from one
                unified, responsive workspace.
              </p>
              <div className="d-flex flex-wrap gap-2">
                <Link
                  to={primaryTarget}
                  className="btn btn-light fw-semibold px-4 py-2 d-inline-flex align-items-center gap-2 touch-target"
                >
                  <span>{user ? 'Go to Dashboard' : 'Get Started'}</span>
                  <ArrowRight size={16} />
                </Link>
                {!user && (
                  <Link
                    to="/login"
                    className="btn btn-outline-light px-4 py-2 touch-target"
                  >
                    Sign In
                  </Link>
                )}
              </div>
            </div>

            {/* Clean Dashboard Preview Illustration (no fake numbers) */}
            <div className="col-12 col-lg-6">
              <div
                className="rounded-4 p-3 p-md-4 shadow-lg"
                style={{
                  backgroundColor: '#ffffff',
                  color: '#0f172a',
                  border: '1px solid rgba(255,255,255,0.2)',
                }}
              >
                <div className="d-flex align-items-center justify-content-between pb-3 mb-3 border-bottom">
                  <div className="d-flex align-items-center gap-2">
                    <span className="rounded-circle bg-danger d-inline-block" style={{ width: 10, height: 10 }} />
                    <span className="rounded-circle bg-warning d-inline-block" style={{ width: 10, height: 10 }} />
                    <span className="rounded-circle bg-success d-inline-block" style={{ width: 10, height: 10 }} />
                    <span className="small fw-semibold text-navy ms-2">Unified Workspace</span>
                  </div>
                  <span className="badge bg-primary-subtle text-primary">Live Sync</span>
                </div>

                <div className="row g-2 mb-3">
                  {['Companies', 'Branches', 'Clients', 'Invoices'].map((label) => (
                    <div key={label} className="col-6 col-sm-3">
                      <div className="p-2 rounded-3 border bg-light">
                        <div className="small text-muted">{label}</div>
                        <div
                          className="rounded mt-2"
                          style={{ height: 10, width: '65%', backgroundColor: '#cbd5e1' }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="row g-2">
                  <div className="col-7">
                    <div className="p-3 rounded-3 border bg-light h-100">
                      <div className="small fw-semibold text-navy mb-2">Revenue &amp; Trends</div>
                      <div className="d-flex align-items-end gap-2" style={{ height: 70 }}>
                        {[38, 55, 45, 70, 62, 85].map((h, idx) => (
                          <div
                            key={idx}
                            className="flex-grow-1 rounded-top"
                            style={{
                              height: `${h}%`,
                              backgroundColor: idx === 5 ? '#2563eb' : '#93c5fd',
                            }}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="col-5">
                    <div className="p-3 rounded-3 border bg-light h-100 d-flex flex-column justify-content-between">
                      <div className="small fw-semibold text-navy">Invoice Status</div>
                      <div className="d-flex flex-column gap-2 mt-2">
                        <div className="d-flex justify-content-between small">
                          <span className="text-success fw-medium">Paid</span>
                          <span className="rounded bg-success" style={{ width: 42, height: 8, alignSelf: 'center' }} />
                        </div>
                        <div className="d-flex justify-content-between small">
                          <span className="text-warning fw-medium">Pending</span>
                          <span className="rounded bg-warning" style={{ width: 28, height: 8, alignSelf: 'center' }} />
                        </div>
                        <div className="d-flex justify-content-between small">
                          <span className="text-danger fw-medium">Overdue</span>
                          <span className="rounded bg-danger" style={{ width: 16, height: 8, alignSelf: 'center' }} />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4 Feature Cards */}
      <section id="features" className="py-5 px-3">
        <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
          <div className="text-center mb-4">
            <h2 className="h3 fw-bold text-navy mb-2">Key Features</h2>
            <p className="text-muted mb-0">
              Everything you need to run multi-branch billing cleanly on desktop and mobile.
            </p>
          </div>
          <div className="row g-3">
            {FEATURES.map((feat) => (
              <div key={feat.title} className="col-12 col-sm-6 col-lg-3">
                <div className="ui-card p-4 h-100">
                  <div
                    className="rounded-3 d-inline-flex align-items-center justify-content-center mb-3"
                    style={{ width: 44, height: 44, backgroundColor: feat.bg }}
                  >
                    {feat.icon}
                  </div>
                  <h3 className="h6 fw-bold text-navy mb-2">{feat.title}</h3>
                  <p className="small text-muted mb-0">{feat.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Workflow Overview */}
      <section id="workflow" className="py-4 px-3">
        <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
          <div className="ui-card p-4">
            <div className="row align-items-center g-3">
              <div className="col-12 col-lg-7">
                <h2 className="h5 fw-bold text-navy mb-2">Structured Hierarchy</h2>
                <p className="small text-muted mb-3">
                  Navigate seamlessly from Companies to Branches, Categories, Products, Clients,
                  Invoices, and Performance Reports.
                </p>
                <div className="d-flex flex-wrap gap-3 small text-dark">
                  {['Company & Branch Setup', 'GST & Discount Rules', 'PDF & CSV Exports'].map((item) => (
                    <span key={item} className="d-inline-flex align-items-center gap-1 fw-medium">
                      <CheckCircle2 size={16} className="text-success" />
                      {item}
                    </span>
                  ))}
                </div>
              </div>
              <div className="col-12 col-lg-5 text-lg-end">
                <Link to={primaryTarget} className="btn btn-accent px-4 py-2 touch-target">
                  {user ? 'Open Companies Dashboard' : 'Sign In to Start'}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="px-3 py-4 mt-auto">
        <div
          className="bg-navy-gradient rounded-4 p-4 p-md-5 text-center"
          style={{ maxWidth: '1280px', margin: '0 auto' }}
        >
          <h2 className="h4 fw-bold text-white mb-2">Streamline Your Billing Today</h2>
          <p className="small text-white-50 mb-3">
            Access your companies, clients, invoices, and branch analytics in one place.
          </p>
          <Link to={primaryTarget} className="btn btn-light fw-semibold px-4 py-2 touch-target">
            {user ? 'Go to Dashboard' : 'Login / Register'}
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-top py-3 px-3 mt-3">
        <div
          className="d-flex flex-column flex-sm-row justify-content-between align-items-center gap-2 small text-muted"
          style={{ maxWidth: '1280px', margin: '0 auto' }}
        >
          <span>© {new Date().getFullYear()} Billing Management System</span>
          <div className="d-flex gap-3">
            <Link to="/login" className="text-muted text-decoration-none">
              Login
            </Link>
            <Link to="/companies" className="text-muted text-decoration-none">
              Dashboard
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
