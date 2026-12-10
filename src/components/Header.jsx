import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Briefcase,
  Search,
  LogOut,
  LayoutDashboard,
  Building2,
  Users,
  FileText,
  BarChart3,
  User,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Header = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchQuery, setSearchQuery] = useState('');

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleSearch = (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;
    navigate(`/companies?q=${encodeURIComponent(q)}`);
  };

  // Extract companyId / branchId from current URL if available
  const companyMatch = location.pathname.match(/\/companies\/([^/]+)/);
  const branchMatch = location.pathname.match(/\/branches\/([^/]+)/);
  const activeCompanyId = companyMatch?.[1] || localStorage.getItem('activeCompanyId');
  const activeBranchId = branchMatch?.[1] || localStorage.getItem('activeBranchId');

  const clientsPath = activeCompanyId ? `/companies/${activeCompanyId}/clients` : '/clients';
  const invoicesPath =
    activeCompanyId && activeBranchId
      ? `/companies/${activeCompanyId}/branches/${activeBranchId}/invoices`
      : '/invoices';
  const reportsPath =
    activeCompanyId && activeBranchId
      ? `/companies/${activeCompanyId}/branches/${activeBranchId}/report`
      : '/reports';

  const navTabs = [
    {
      key: 'dashboard',
      label: 'Dashboard',
      to: '/dashboard',
      icon: <LayoutDashboard size={16} />,
      isActive: location.pathname === '/dashboard',
    },
    {
      key: 'companies',
      label: 'Companies',
      to: '/companies',
      icon: <Building2 size={16} />,
      isActive: location.pathname === '/companies',
    },
    {
      key: 'clients',
      label: 'Clients',
      to: clientsPath,
      icon: <Users size={16} />,
      isActive: location.pathname.includes('/clients'),
    },
    {
      key: 'invoices',
      label: 'Invoices',
      to: invoicesPath,
      icon: <FileText size={16} />,
      isActive: location.pathname.includes('/invoices'),
    },
    {
      key: 'reports',
      label: 'Reports',
      to: reportsPath,
      icon: <BarChart3 size={16} />,
      isActive: location.pathname.includes('/report'),
    },
  ];

  return (
    <>
      <header className="sticky-top no-print shadow-sm">
        {/* Top Navy-to-Blue Gradient Bar */}
        <div className="bg-navy-gradient px-3 py-2">
          <div
            className="d-flex align-items-center justify-content-between gap-2 flex-wrap"
            style={{ maxWidth: '1440px', margin: '0 auto' }}
          >
            {/* App Name */}
            <Link
              to="/companies"
              className="d-flex align-items-center gap-2 text-white text-decoration-none fw-bold touch-target"
            >
              <span
                className="d-inline-flex align-items-center justify-content-center rounded-2"
                style={{ width: 32, height: 32, backgroundColor: 'rgba(255,255,255,0.16)' }}
              >
                <Briefcase size={17} className="text-white" />
              </span>
              <span className="fs-6 text-truncate">Billing Management System</span>
            </Link>

            {/* Search */}
            <form
              onSubmit={handleSearch}
              className="d-none d-lg-flex align-items-center flex-grow-1 mx-3"
              style={{ maxWidth: '340px' }}
            >
              <div className="input-group input-group-sm">
                <span
                  className="input-group-text border-0 text-white-50"
                  style={{ backgroundColor: 'rgba(255,255,255,0.14)' }}
                >
                  <Search size={14} />
                </span>
                <input
                  type="search"
                  className="form-control border-0 text-white"
                  placeholder="Search companies..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={{
                    backgroundColor: 'rgba(255,255,255,0.14)',
                    color: '#fff',
                  }}
                />
              </div>
            </form>

            {/* User & Logout */}
            <div className="d-flex align-items-center gap-2 ms-auto">
              <div
                className="d-none d-sm-flex align-items-center gap-2 px-2 py-1 rounded-2 small"
                style={{ backgroundColor: 'rgba(255,255,255,0.12)' }}
              >
                <User size={15} />
                <span className="text-truncate" style={{ maxWidth: '140px' }}>
                  {user?.name || 'User'}
                </span>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="btn btn-light btn-sm d-inline-flex align-items-center gap-1 fw-medium touch-target"
              >
                <LogOut size={15} />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>

        {/* Desktop & Tablet Sub-Navigation Tabs */}
        <nav className="app-subnav d-none d-md-block px-3 py-2" aria-label="Primary navigation">
          <div
            className="d-flex align-items-center gap-2"
            style={{ maxWidth: '1440px', margin: '0 auto' }}
          >
            {navTabs.map((tab) => (
              <Link
                key={tab.key}
                to={tab.to}
                className={`app-nav-tab ${tab.isActive ? 'active' : ''}`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </Link>
            ))}
          </div>
        </nav>
      </header>

      {/* Mobile Fixed Bottom Navigation Bar */}
      <nav className="app-mobile-bottombar d-md-none no-print" aria-label="Mobile navigation">
        {navTabs.map((tab) => (
          <Link
            key={tab.key}
            to={tab.to}
            className={`app-mobile-tab ${tab.isActive ? 'active' : ''}`}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </Link>
        ))}
      </nav>
    </>
  );
};

export default Header;
