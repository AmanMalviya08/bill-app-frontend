import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import axios from 'axios';
import 'react-toastify/dist/ReactToastify.css';

import Header from './components/Header';
import ProtectedRoute from './components/ProtectedRoute';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Companies from './pages/Companies';
import Clients from './components/Clients';
import ClientDetail from './components/ClientDetail';
import ClientInvoiceList from './components/ClientInvoiceList';
import InvoiceList from './components/InvoiceList';
import InvoiceForm from './components/InvoiceForm';
import InvoiceDetail from './components/InvoiceDetail';
import PrintInvoice from './components/PrintInvoice';
import BranchPerformanceReport from './components/BranchPerformanceReport';
import InvoiceReport from './components/InvoiceReport';

const Layout = ({ children }) => (
  <ProtectedRoute>
    <div className="app-shell">
      <Header />
      <main className="app-main container-fluid px-2 px-sm-3 px-md-4 py-3 py-md-4">
        {children}
      </main>
    </div>
  </ProtectedRoute>
);

// Resolves top-level /clients, /invoices, /reports tabs to the active or first company/branch
const ContextRouteResolver = ({ target }) => {
  const [resolvedPath, setResolvedPath] = useState(null);

  useEffect(() => {
    let mounted = true;
    const resolve = async () => {
      try {
        let companyId = localStorage.getItem('activeCompanyId');
        let branchId = localStorage.getItem('activeBranchId');

        if (!companyId) {
          const { data: companies } = await axios.get('/api/companies');
          if (companies?.length) {
            companyId = companies[0]._id;
            localStorage.setItem('activeCompanyId', companyId);
          }
        }

        if (!companyId) {
          if (mounted) setResolvedPath('/companies');
          return;
        }

        if (target === 'clients') {
          if (mounted) setResolvedPath(`/companies/${companyId}/clients`);
          return;
        }

        if (!branchId) {
          const { data: branches } = await axios.get(`/api/companies/${companyId}/branches`);
          if (branches?.length) {
            branchId = branches[0]._id;
            localStorage.setItem('activeBranchId', branchId);
          }
        }

        if (!branchId) {
          if (mounted) setResolvedPath('/companies');
          return;
        }

        if (target === 'invoices') {
          if (mounted) setResolvedPath(`/companies/${companyId}/branches/${branchId}/invoices`);
        } else if (target === 'reports') {
          if (mounted) setResolvedPath(`/companies/${companyId}/branches/${branchId}/report`);
        }
      } catch {
        if (mounted) setResolvedPath('/companies');
      }
    };

    resolve();
    return () => {
      mounted = false;
    };
  }, [target]);

  if (resolvedPath) {
    return <Navigate to={resolvedPath} replace />;
  }

  return (
    <Layout>
      <div className="text-center py-5">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    </Layout>
  );
};

const App = () => {
  return (
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />

        {/* Protected Top-Level Routes */}
        <Route path="/dashboard" element={<Layout><BranchPerformanceReport /></Layout>} />
        <Route path="/companies" element={<Layout><Companies /></Layout>} />
        <Route path="/clients" element={<ProtectedRoute><ContextRouteResolver target="clients" /></ProtectedRoute>} />
        <Route path="/invoices" element={<ProtectedRoute><ContextRouteResolver target="invoices" /></ProtectedRoute>} />
        <Route path="/reports" element={<ProtectedRoute><ContextRouteResolver target="reports" /></ProtectedRoute>} />

        {/* Client Routes */}
        <Route path="/companies/:companyId/clients" element={<Layout><Clients /></Layout>} />
        <Route path="/companies/:companyId/clients/:clientId" element={<Layout><ClientDetail /></Layout>} />
        <Route path="/companies/:companyId/clients/:clientId/invoices" element={<Layout><ClientInvoiceList /></Layout>} />

        {/* Invoice Routes */}
        <Route path="/companies/:companyId/branches/:branchId/invoices" element={<Layout><InvoiceList /></Layout>} />
        <Route path="/companies/:companyId/branches/:branchId/invoices/new" element={<Layout><InvoiceForm /></Layout>} />
        <Route path="/companies/:companyId/branches/:branchId/invoices/:invoiceId" element={<Layout><InvoiceDetail /></Layout>} />
        <Route path="/companies/:companyId/branches/:branchId/invoices/:invoiceId/edit" element={<Layout><InvoiceForm isEdit /></Layout>} />
        <Route path="/companies/:companyId/branches/:branchId/invoices/:invoiceId/print" element={<ProtectedRoute><PrintInvoice /></ProtectedRoute>} />

        {/* Reports */}
        <Route path="/companies/:companyId/branches/:branchId/report" element={<Layout><BranchPerformanceReport /></Layout>} />
        <Route path="/companies/:companyId/invoice-report" element={<Layout><InvoiceReport /></Layout>} />

        {/* Catch-all route */}
        <Route path="*" element={<Navigate to="/companies" replace />} />
      </Routes>
      <ToastContainer position="bottom-right" autoClose={4000} />
    </Router>
  );
};

export default App;
