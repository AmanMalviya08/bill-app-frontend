import React, { useState, useEffect, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import * as XLSX from 'xlsx';
import { toast } from 'react-toastify';
import {
  FileText,
  CheckCircle2,
  Clock,
  AlertCircle,
  IndianRupee,
  Search,
  Plus,
  Trash2,
  Eye,
  Download,
  Pencil,
} from 'lucide-react';
import {
  StatCard,
  Card,
  DataTable,
  Badge,
  Button,
  ConfirmModal,
  EmptyState,
} from './ui';

const formatCurrency = (val) => `₹${(Number(val) || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const getEffectiveStatus = (invoice) => {
  if (invoice.paymentStatus === 'paid') return 'paid';
  if (invoice.dueDate && new Date(invoice.dueDate) < new Date()) return 'overdue';
  return invoice.paymentStatus || 'pending';
};

const InvoiceList = () => {
  const { companyId, branchId } = useParams();

  const [invoices, setInvoices] = useState([]);
  const [clients, setClients] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState(null);

  // Sub-tabs matching Mockup 4
  const [activeTab, setActiveTab] = useState('management');

  // Client panel filters
  const [clientSearch, setClientSearch] = useState('');
  const [clientFilter, setClientFilter] = useState('all');

  // Invoice panel filters
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [selectedInvoices, setSelectedInvoices] = useState([]);
  const [confirmBulkDelete, setConfirmBulkDelete] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const invoicesPerPage = 8;

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        setError(null);
        if (companyId) localStorage.setItem('activeCompanyId', companyId);
        if (branchId) localStorage.setItem('activeBranchId', branchId);

        let url = `/api/companies/${companyId}/branches/${branchId}/invoices`;
        const params = new URLSearchParams();
        if (searchTerm) params.append('search', searchTerm);
        if (statusFilter !== 'all' && statusFilter !== 'overdue') {
          params.append('status', statusFilter);
        }
        if (dateRange.start) params.append('startDate', dateRange.start);
        if (dateRange.end) params.append('endDate', dateRange.end);
        if (params.toString()) url += `?${params.toString()}`;

        const [invoicesRes, clientsRes] = await Promise.all([
          axios.get(url),
          axios.get(`/api/companies/${companyId}/clients`).catch(() => ({ data: [] })),
        ]);

        setInvoices(Array.isArray(invoicesRes.data) ? invoicesRes.data : []);
        setClients(Array.isArray(clientsRes.data) ? clientsRes.data : []);
        setCurrentPage(1);
      } catch (err) {
        console.error('Error fetching invoices:', err);
        setError('Failed to load invoices. Please try again.');
        toast.error('Failed to load invoices');
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [companyId, branchId, searchTerm, statusFilter, dateRange]);

  const displayedInvoices = useMemo(() => {
    if (statusFilter === 'overdue') {
      return invoices.filter((inv) => getEffectiveStatus(inv) === 'overdue');
    }
    return invoices;
  }, [invoices, statusFilter]);

  const stats = useMemo(() => {
    let paidCount = 0;
    let paidAmount = 0;
    let pendingCount = 0;
    let pendingAmount = 0;
    let overdueCount = 0;
    let overdueAmount = 0;
    let totalRevenue = 0;

    invoices.forEach((inv) => {
      const amt = inv.grandTotal || 0;
      totalRevenue += amt;
      const st = getEffectiveStatus(inv);
      if (st === 'paid') {
        paidCount += 1;
        paidAmount += amt;
      } else if (st === 'overdue') {
        overdueCount += 1;
        overdueAmount += amt;
      } else {
        pendingCount += 1;
        pendingAmount += amt;
      }
    });

    return {
      total: invoices.length,
      paidCount,
      paidAmount,
      pendingCount,
      pendingAmount,
      overdueCount,
      overdueAmount,
      totalRevenue,
    };
  }, [invoices]);

  const filteredClients = useMemo(() => {
    return clients.filter((c) => {
      const q = clientSearch.toLowerCase();
      const matchesSearch =
        (c.name || '').toLowerCase().includes(q) ||
        (c.phone || '').includes(clientSearch) ||
        (c.email || '').toLowerCase().includes(q);
      const matchesFilter =
        clientFilter === 'all' ||
        (clientFilter === 'regular' && c.isRegular) ||
        (clientFilter === 'non-regular' && !c.isRegular);
      return matchesSearch && matchesFilter;
    });
  }, [clients, clientSearch, clientFilter]);

  const handleSelectInvoice = (invoiceId) => {
    setSelectedInvoices((prev) =>
      prev.includes(invoiceId) ? prev.filter((id) => id !== invoiceId) : [...prev, invoiceId]
    );
  };

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedInvoices(displayedInvoices.map((inv) => inv._id));
    } else {
      setSelectedInvoices([]);
    }
  };

  const handleBulkDelete = async () => {
    if (!selectedInvoices.length) return;
    try {
      setIsDeleting(true);
      await axios.post(
        `/api/companies/${companyId}/branches/${branchId}/invoices/bulk-delete`,
        { invoiceIds: selectedInvoices }
      );
      setInvoices((prev) => prev.filter((inv) => !selectedInvoices.includes(inv._id)));
      setSelectedInvoices([]);
      setConfirmBulkDelete(false);
      toast.success('Selected invoices deleted successfully!');
    } catch (err) {
      console.error('Error deleting invoices:', err);
      toast.error('Failed to delete selected invoices');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleDownloadPDF = async (invoice) => {
    try {
      const { jsPDF } = await import('jspdf');
      const doc = new jsPDF();
      doc.setFontSize(18);
      doc.text(`Invoice #${invoice.invoiceNumber || ''}`, 20, 25);
      doc.setFontSize(11);
      doc.text(`Client: ${invoice.client?.name || 'N/A'}`, 20, 38);
      doc.text(`Date: ${new Date(invoice.date || invoice.createdAt).toLocaleDateString('en-IN')}`, 20, 46);
      doc.text(`Status: ${getEffectiveStatus(invoice).toUpperCase()}`, 20, 54);
      doc.text(`Grand Total: Rs. ${(invoice.grandTotal || 0).toFixed(2)}`, 20, 66);
      doc.save(`Invoice-${invoice.invoiceNumber || invoice._id}.pdf`);
      toast.success('PDF downloaded');
    } catch {
      toast.error('Failed to generate PDF');
    }
  };

  const handleExport = (type) => {
    if (!displayedInvoices.length) {
      toast.info('No invoices to export');
      return;
    }
    const rows = displayedInvoices.map((inv) => ({
      'Invoice #': inv.invoiceNumber,
      Client: inv.client?.name || 'N/A',
      Date: new Date(inv.date || inv.createdAt).toLocaleDateString('en-IN'),
      Amount: (inv.grandTotal || 0).toFixed(2),
      Status: getEffectiveStatus(inv),
      'Payment Method': inv.paymentMethod || 'N/A',
    }));

    if (type === 'csv') {
      const headers = Object.keys(rows[0]);
      const csv = [
        headers.join(','),
        ...rows.map((r) => headers.map((h) => `"${String(r[h]).replace(/"/g, '""')}"`).join(',')),
      ].join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `invoices-${branchId}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success('Exported CSV');
    } else {
      const ws = XLSX.utils.json_to_sheet(rows);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Invoices');
      XLSX.writeFile(wb, `invoices-${branchId}.xlsx`);
      toast.success('Exported Excel');
    }
  };

  const totalPages = Math.max(1, Math.ceil(displayedInvoices.length / invoicesPerPage));
  const indexOfFirst = (currentPage - 1) * invoicesPerPage;
  const currentInvoices = displayedInvoices.slice(indexOfFirst, indexOfFirst + invoicesPerPage);

  const invoiceColumns = [
    {
      key: 'select',
      header: (
        <input
          type="checkbox"
          className="form-check-input"
          checked={
            selectedInvoices.length === displayedInvoices.length && displayedInvoices.length > 0
          }
          onChange={handleSelectAll}
          aria-label="Select all invoices"
        />
      ),
      render: (inv) => (
        <input
          type="checkbox"
          className="form-check-input"
          checked={selectedInvoices.includes(inv._id)}
          onChange={() => handleSelectInvoice(inv._id)}
          aria-label={`Select invoice ${inv.invoiceNumber}`}
        />
      ),
    },
    {
      key: 'invoiceNumber',
      header: 'Invoice #',
      render: (inv) => (
        <Link
          to={`/companies/${companyId}/branches/${branchId}/invoices/${inv._id}`}
          className="fw-semibold text-navy text-decoration-none"
        >
          {inv.invoiceNumber}
        </Link>
      ),
    },
    {
      key: 'client',
      header: 'Client',
      render: (inv) => inv.client?.name || 'N/A',
    },
    {
      key: 'date',
      header: 'Date',
      render: (inv) => new Date(inv.date || inv.createdAt).toLocaleDateString('en-IN'),
    },
    {
      key: 'grandTotal',
      header: 'Amount',
      headerClassName: 'text-end',
      cellClassName: 'text-end fw-semibold',
      render: (inv) => formatCurrency(inv.grandTotal),
    },
    {
      key: 'status',
      header: 'Status',
      render: (inv) => <Badge variant={getEffectiveStatus(inv)} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      headerClassName: 'text-end',
      cellClassName: 'text-end',
      render: (inv) => (
        <div className="d-inline-flex gap-1">
          <Link
            to={`/companies/${companyId}/branches/${branchId}/invoices/${inv._id}`}
            className="btn btn-sm btn-outline-secondary d-inline-flex align-items-center gap-1"
          >
            <Eye size={13} />
            <span>View</span>
          </Link>
          <button
            type="button"
            onClick={() => handleDownloadPDF(inv)}
            className="btn btn-sm btn-outline-primary d-inline-flex align-items-center gap-1"
          >
            <Download size={13} />
            <span>PDF</span>
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="d-flex flex-column gap-3">
      {/* Page Header */}
      <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-2">
        <div>
          <h1 className="h4 fw-bold text-navy mb-0">Invoice &amp; Client Management</h1>
          <div className="small text-muted">Track branch invoices, payments, and client billing</div>
        </div>
        <Link
          to={`/companies/${companyId}/branches/${branchId}/invoices/new`}
          className="btn btn-accent d-inline-flex align-items-center gap-1 touch-target"
        >
          <Plus size={16} />
          <span>Create Invoice</span>
        </Link>
      </div>

      {/* 5 Stat Cards */}
      <div className="row g-3">
        <div className="col-6 col-md-4 col-xl">
          <StatCard
            title="Total Invoices"
            value={stats.total}
            icon={<FileText size={19} />}
            tone="blue"
          />
        </div>
        <div className="col-6 col-md-4 col-xl">
          <StatCard
            title="Paid Invoices"
            value={stats.paidCount}
            subtitle={formatCurrency(stats.paidAmount)}
            icon={<CheckCircle2 size={19} />}
            tone="green"
          />
        </div>
        <div className="col-6 col-md-4 col-xl">
          <StatCard
            title="Pending Invoices"
            value={stats.pendingCount}
            subtitle={formatCurrency(stats.pendingAmount)}
            icon={<Clock size={19} />}
            tone="amber"
          />
        </div>
        <div className="col-6 col-md-6 col-xl">
          <StatCard
            title="Overdue Invoices"
            value={stats.overdueCount}
            subtitle={formatCurrency(stats.overdueAmount)}
            icon={<AlertCircle size={19} />}
            tone="red"
          />
        </div>
        <div className="col-12 col-md-6 col-xl">
          <StatCard
            title="Total Revenue"
            value={formatCurrency(stats.totalRevenue)}
            icon={<IndianRupee size={19} />}
            tone="cyan"
          />
        </div>
      </div>

      {/* Sub-tabs */}
      <div className="border-bottom d-flex gap-4">
        <button
          type="button"
          onClick={() => setActiveTab('management')}
          className={`btn btn-link text-decoration-none px-0 pb-2 rounded-0 fw-semibold ${
            activeTab === 'management'
              ? 'text-primary border-bottom border-primary border-2'
              : 'text-muted'
          }`}
        >
          Client Management
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('templates')}
          className={`btn btn-link text-decoration-none px-0 pb-2 rounded-0 fw-semibold ${
            activeTab === 'templates'
              ? 'text-primary border-bottom border-primary border-2'
              : 'text-muted'
          }`}
        >
          Client Templates
        </button>
      </div>

      {error && (
        <div className="alert alert-danger d-flex justify-content-between align-items-center mb-0">
          <span>{error}</span>
          <Button size="sm" variant="outline-danger" onClick={() => window.location.reload()}>
            Retry
          </Button>
        </div>
      )}

      {activeTab === 'templates' ? (
        <Card>
          <EmptyState
            title="Client Templates — Coming Soon"
            description="No backend endpoint exists yet for client templates (requires GET /api/companies/:companyId/client-templates)."
          />
        </Card>
      ) : (
        <div className="row g-3">
          {/* Left Panel: Client Management */}
          <div className="col-12 col-lg-4">
            <Card
              title="Client Management"
              actions={
                <Link
                  to={`/companies/${companyId}/clients`}
                  className="btn btn-accent btn-sm d-inline-flex align-items-center gap-1"
                >
                  <Plus size={14} />
                  <span>Manage</span>
                </Link>
              }
              className="h-100"
            >
              <div className="input-group input-group-sm mb-2">
                <span className="input-group-text bg-white">
                  <Search size={14} className="text-muted" />
                </span>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Search clients..."
                  value={clientSearch}
                  onChange={(e) => setClientSearch(e.target.value)}
                />
              </div>

              <div className="d-flex flex-wrap gap-1 mb-3">
                {[
                  { key: 'all', label: 'All' },
                  { key: 'regular', label: 'Regular' },
                  { key: 'non-regular', label: 'One-Time' },
                ].map((f) => (
                  <button
                    key={f.key}
                    type="button"
                    onClick={() => setClientFilter(f.key)}
                    className={`btn btn-sm ${
                      clientFilter === f.key ? 'btn-accent' : 'btn-outline-secondary'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              {filteredClients.length === 0 ? (
                <EmptyState
                  title="No clients found"
                  description="Add clients in Client Management."
                />
              ) : (
                <div className="d-flex flex-column gap-2 overflow-auto" style={{ maxHeight: 440 }}>
                  {filteredClients.map((client) => (
                    <div
                      key={client._id}
                      className="ui-card p-2 d-flex justify-content-between align-items-center gap-2"
                    >
                      <div className="min-w-0">
                        <div className="d-flex align-items-center gap-2">
                          <Link
                            to={`/companies/${companyId}/clients/${client._id}`}
                            className="fw-semibold text-navy text-decoration-none text-truncate"
                          >
                            {client.name}
                          </Link>
                          <Badge variant={client.isRegular ? 'regular' : 'one-time'}>
                            {client.isRegular ? 'Regular' : 'One-Time'}
                          </Badge>
                        </div>
                        <div className="text-muted text-truncate" style={{ fontSize: '0.75rem' }}>
                          {client.phone} {client.email ? `· ${client.email}` : ''}
                        </div>
                      </div>
                      <Link
                        to={`/companies/${companyId}/clients/${client._id}`}
                        className="btn btn-sm btn-outline-secondary flex-shrink-0"
                        title="View client"
                      >
                        <Pencil size={13} />
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>

          {/* Right Panel: Invoice Records & Creation */}
          <div className="col-12 col-lg-8">
            <Card
              title="Invoice Records & Creation"
              actions={
                <Link
                  to={`/companies/${companyId}/branches/${branchId}/invoices/new`}
                  className="btn btn-accent btn-sm d-inline-flex align-items-center gap-1"
                >
                  <Plus size={14} />
                  <span>Create Invoice</span>
                </Link>
              }
              bodyClassName="p-0"
              className="h-100"
            >
              {/* Filters */}
              <div className="p-3 border-bottom row g-2">
                <div className="col-12 col-md-5">
                  <div className="input-group input-group-sm">
                    <span className="input-group-text bg-white">
                      <Search size={14} className="text-muted" />
                    </span>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Search invoice #, client..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                </div>
                <div className="col-12 col-sm-4 col-md-3">
                  <select
                    className="form-select form-select-sm"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                  >
                    <option value="all">All Statuses</option>
                    <option value="paid">Paid</option>
                    <option value="pending">Pending</option>
                    <option value="partially_paid">Partially Paid</option>
                    <option value="overdue">Overdue</option>
                  </select>
                </div>
                <div className="col-6 col-sm-4 col-md-2">
                  <input
                    type="date"
                    className="form-control form-control-sm"
                    value={dateRange.start}
                    onChange={(e) => setDateRange((p) => ({ ...p, start: e.target.value }))}
                    aria-label="Start date"
                  />
                </div>
                <div className="col-6 col-sm-4 col-md-2">
                  <input
                    type="date"
                    className="form-control form-control-sm"
                    value={dateRange.end}
                    onChange={(e) => setDateRange((p) => ({ ...p, end: e.target.value }))}
                    aria-label="End date"
                  />
                </div>
              </div>

              {/* Bulk Selection Bar */}
              {selectedInvoices.length > 0 && (
                <div className="px-3 py-2 bg-light border-bottom d-flex justify-content-between align-items-center">
                  <span className="small fw-medium">{selectedInvoices.length} selected</span>
                  <div className="d-flex gap-2">
                    <Button
                      size="sm"
                      variant="outline-danger"
                      onClick={() => setConfirmBulkDelete(true)}
                      icon={<Trash2 size={14} />}
                    >
                      Delete Selected
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setSelectedInvoices([])}
                    >
                      Clear
                    </Button>
                  </div>
                </div>
              )}

              <DataTable
                columns={invoiceColumns}
                data={currentInvoices}
                loading={isLoading}
                emptyTitle="No invoices found"
                emptyDescription="Try adjusting your filters or create your first invoice."
                emptyAction={
                  <Link
                    to={`/companies/${companyId}/branches/${branchId}/invoices/new`}
                    className="btn btn-accent btn-sm"
                  >
                    Create Invoice
                  </Link>
                }
                renderMobileCard={(inv) => (
                  <div className="ui-card p-3">
                    <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                      <div>
                        <Link
                          to={`/companies/${companyId}/branches/${branchId}/invoices/${inv._id}`}
                          className="fw-bold text-navy text-decoration-none"
                        >
                          {inv.invoiceNumber}
                        </Link>
                        <div className="small text-muted">
                          {inv.client?.name || 'N/A'} ·{' '}
                          {new Date(inv.date || inv.createdAt).toLocaleDateString('en-IN')}
                        </div>
                      </div>
                      <Badge variant={getEffectiveStatus(inv)} />
                    </div>
                    <div className="d-flex justify-content-between align-items-center pt-2 border-top">
                      <span className="fw-bold text-navy">{formatCurrency(inv.grandTotal)}</span>
                      <div className="d-flex gap-2">
                        <Link
                          to={`/companies/${companyId}/branches/${branchId}/invoices/${inv._id}`}
                          className="btn btn-sm btn-outline-secondary"
                        >
                          View
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDownloadPDF(inv)}
                          className="btn btn-sm btn-outline-primary"
                        >
                          PDF
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              />

              {/* Pagination + Quick Export */}
              {displayedInvoices.length > 0 && (
                <div className="p-3 border-top d-flex flex-column flex-sm-row justify-content-between align-items-center gap-2">
                  <div className="small text-muted">
                    Showing {indexOfFirst + 1}–
                    {Math.min(indexOfFirst + invoicesPerPage, displayedInvoices.length)} of{' '}
                    {displayedInvoices.length} invoices
                  </div>

                  {totalPages > 1 && (
                    <nav aria-label="Invoice pagination">
                      <ul className="pagination pagination-sm mb-0">
                        <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                          <button
                            className="page-link"
                            onClick={() => setCurrentPage((p) => p - 1)}
                            disabled={currentPage === 1}
                          >
                            &lsaquo;
                          </button>
                        </li>
                        {Array.from({ length: totalPages }, (_, i) => i + 1).map((num) => (
                          <li key={num} className={`page-item ${currentPage === num ? 'active' : ''}`}>
                            <button className="page-link" onClick={() => setCurrentPage(num)}>
                              {num}
                            </button>
                          </li>
                        ))}
                        <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
                          <button
                            className="page-link"
                            onClick={() => setCurrentPage((p) => p + 1)}
                            disabled={currentPage === totalPages}
                          >
                            &rsaquo;
                          </button>
                        </li>
                      </ul>
                    </nav>
                  )}

                  <div className="d-flex align-items-center gap-2 small">
                    <span className="text-muted">Quick export:</span>
                    <button
                      type="button"
                      onClick={() => handleExport('csv')}
                      className="btn btn-sm btn-outline-secondary"
                    >
                      CSV
                    </button>
                    <button
                      type="button"
                      onClick={() => handleExport('xlsx')}
                      className="btn btn-sm btn-outline-secondary"
                    >
                      Excel
                    </button>
                  </div>
                </div>
              )}
            </Card>
          </div>
        </div>
      )}

      <ConfirmModal
        show={confirmBulkDelete}
        onClose={() => setConfirmBulkDelete(false)}
        onConfirm={handleBulkDelete}
        title="Delete Invoices"
        message={`Are you sure you want to delete ${selectedInvoices.length} selected invoice(s)?`}
        loading={isDeleting}
      />
    </div>
  );
};

export default InvoiceList;
