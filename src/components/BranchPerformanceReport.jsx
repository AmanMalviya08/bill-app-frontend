import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import {
  Printer,
  Download,
  IndianRupee,
  FileText,
  Users,
  TrendingUp,
  Percent,
  Bell,
  FileSpreadsheet,
  AlertTriangle,
} from 'lucide-react';
import { StatCard, Card, DataTable, Badge, Button, EmptyState } from './ui';

const formatCurrency = (amount) => {
  try {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount || 0);
  } catch {
    return `₹${amount || 0}`;
  }
};

const safeGet = (obj, path, defaultValue = null) =>
  path.split('.').reduce((acc, key) => (acc && acc[key] !== undefined ? acc[key] : defaultValue), obj);

// Smooth cubic bezier SVG path helper
const buildSmoothPath = (pts) => {
  if (!pts.length) return '';
  if (pts.length === 1) return `M ${pts[0].x} ${pts[0].y}`;
  let d = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 0; i < pts.length - 1; i += 1) {
    const p0 = pts[i];
    const p1 = pts[i + 1];
    const cx = (p0.x + p1.x) / 2;
    d += ` C ${cx} ${p0.y}, ${cx} ${p1.y}, ${p1.x} ${p1.y}`;
  }
  return d;
};

const BranchPerformanceReport = () => {
  const params = useParams();
  const navigate = useNavigate();

  const [companies, setCompanies] = useState([]);
  const [branches, setBranches] = useState([]);
  const [activeCompanyId, setActiveCompanyId] = useState(
    params.companyId || localStorage.getItem('activeCompanyId') || ''
  );
  const [activeBranchId, setActiveBranchId] = useState(
    params.branchId || localStorage.getItem('activeBranchId') || ''
  );

  const [reportData, setReportData] = useState(null);
  const [invoices, setInvoices] = useState([]);
  const [branchTotals, setBranchTotals] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const [clientType, setClientType] = useState('all');
  const [dateRange, setDateRange] = useState('30d');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // Sync URL params if present
  useEffect(() => {
    if (params.companyId) {
      setActiveCompanyId(params.companyId);
      localStorage.setItem('activeCompanyId', params.companyId);
    }
    if (params.branchId) {
      setActiveBranchId(params.branchId);
      localStorage.setItem('activeBranchId', params.branchId);
    }
  }, [params.companyId, params.branchId]);

  // Resolve companies & default company/branch when on /dashboard
  useEffect(() => {
    let mounted = true;
    const resolveContext = async () => {
      try {
        const { data: companyList } = await axios.get('/api/companies');
        if (!mounted) return;
        const list = Array.isArray(companyList) ? companyList : [];
        setCompanies(list);

        if (!list.length) {
          setIsLoading(false);
          return;
        }

        const cId =
          params.companyId ||
          (list.some((c) => c._id === activeCompanyId) ? activeCompanyId : list[0]._id);

        if (cId !== activeCompanyId) {
          setActiveCompanyId(cId);
          localStorage.setItem('activeCompanyId', cId);
        }

        const { data: branchList } = await axios.get(`/api/companies/${cId}/branches`);
        if (!mounted) return;
        const bList = Array.isArray(branchList) ? branchList : [];
        setBranches(bList);

        if (!bList.length) {
          setActiveBranchId('');
          setIsLoading(false);
          return;
        }

        const bId =
          params.branchId ||
          (bList.some((b) => b._id === activeBranchId) ? activeBranchId : bList[0]._id);

        if (bId !== activeBranchId) {
          setActiveBranchId(bId);
          localStorage.setItem('activeBranchId', bId);
        }
      } catch (err) {
        console.error('Failed to resolve company/branch:', err);
        if (mounted) {
          setError('Failed to load companies and branches.');
          setIsLoading(false);
        }
      }
    };

    resolveContext();
    return () => {
      mounted = false;
    };
  }, [params.companyId, params.branchId]);

  // Fetch report & invoices for activeCompanyId + activeBranchId
  useEffect(() => {
    const fetchAll = async () => {
      if (!activeCompanyId || !activeBranchId) {
        return;
      }

      try {
        setIsLoading(true);
        setError(null);

        const queryParams = { clientType };
        if (dateRange === 'custom' && startDate && endDate) {
          queryParams.startDate = startDate;
          queryParams.endDate = endDate;
        } else if (dateRange !== 'custom') {
          queryParams.dateRange = dateRange;
        }

        const [reportRes, invoicesRes, branchesRes] = await Promise.all([
          axios.get(`/api/companies/${activeCompanyId}/branches/${activeBranchId}/report`, {
            params: queryParams,
            timeout: 30000,
          }),
          axios.get(`/api/companies/${activeCompanyId}/branches/${activeBranchId}/invoices`),
          axios.get(`/api/companies/${activeCompanyId}/branches`),
        ]);

        setReportData(reportRes.data);
        setInvoices(Array.isArray(invoicesRes.data) ? invoicesRes.data : []);
        const branchList = Array.isArray(branchesRes.data) ? branchesRes.data : [];
        setBranches(branchList);

        const perBranch = await Promise.all(
          branchList.slice(0, 6).map(async (b) => {
            if (b._id === activeBranchId) {
              return {
                id: b._id,
                name: b.name,
                revenue: reportRes.data?.summary?.totalRevenue || 0,
              };
            }
            try {
              const r = await axios.get(
                `/api/companies/${activeCompanyId}/branches/${b._id}/report`,
                { params: queryParams }
              );
              return {
                id: b._id,
                name: b.name,
                revenue: r.data?.summary?.totalRevenue || 0,
              };
            } catch {
              return { id: b._id, name: b.name, revenue: 0 };
            }
          })
        );
        setBranchTotals(perBranch.sort((a, b) => b.revenue - a.revenue));
      } catch (err) {
        console.error('Error fetching report data:', err);
        setError(
          err.response?.data?.message ||
            err.message ||
            'Failed to load analytics & report data'
        );
      } finally {
        setIsLoading(false);
      }
    };

    fetchAll();
  }, [activeCompanyId, activeBranchId, clientType, dateRange, startDate, endDate]);

  const handleCompanyChange = async (newCompanyId) => {
    setActiveCompanyId(newCompanyId);
    localStorage.setItem('activeCompanyId', newCompanyId);
    try {
      const { data: bList } = await axios.get(`/api/companies/${newCompanyId}/branches`);
      const list = Array.isArray(bList) ? bList : [];
      setBranches(list);
      const nextBranchId = list[0]?._id || '';
      setActiveBranchId(nextBranchId);
      if (nextBranchId) localStorage.setItem('activeBranchId', nextBranchId);
      else localStorage.removeItem('activeBranchId');
    } catch {
      setBranches([]);
      setActiveBranchId('');
    }
  };

  const handleBranchChange = (newBranchId) => {
    setActiveBranchId(newBranchId);
    localStorage.setItem('activeBranchId', newBranchId);
    if (params.branchId) {
      navigate(`/companies/${activeCompanyId}/branches/${newBranchId}/report`);
    }
  };

  // Compute real invoice status breakdown & monthly trends
  const analytics = useMemo(() => {
    const now = new Date();
    let paidAmount = 0;
    let pendingAmount = 0;
    let overdueAmount = 0;
    let paidCount = 0;
    let pendingCount = 0;
    let overdueCount = 0;

    const monthlyMap = new Map();

    invoices.forEach((inv) => {
      const total = inv.grandTotal || 0;
      const isOverdue =
        inv.paymentStatus !== 'paid' && inv.dueDate && new Date(inv.dueDate) < now;

      if (inv.paymentStatus === 'paid') {
        paidCount += 1;
        paidAmount += total;
      } else if (isOverdue) {
        overdueCount += 1;
        overdueAmount += total;
      } else {
        pendingCount += 1;
        pendingAmount += total;
      }

      const d = new Date(inv.date || inv.createdAt);
      if (!Number.isNaN(d.getTime())) {
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        const label = d.toLocaleDateString('en-IN', { month: 'short' });
        const entry = monthlyMap.get(key) || { key, label, paid: 0, total: 0 };
        entry.total += total;
        if (inv.paymentStatus === 'paid') entry.paid += total;
        monthlyMap.set(key, entry);
      }
    });

    const totalBilled = paidAmount + pendingAmount + overdueAmount;
    const collectionRate = totalBilled > 0 ? Math.round((paidAmount / totalBilled) * 1000) / 10 : 0;

    const monthlySeries = Array.from(monthlyMap.values()).sort((a, b) =>
      a.key.localeCompare(b.key)
    );

    return {
      paidAmount,
      pendingAmount,
      overdueAmount,
      paidCount,
      pendingCount,
      overdueCount,
      totalBilled,
      collectionRate,
      monthlySeries,
    };
  }, [invoices]);

  const handleExportCSV = () => {
    if (!invoices.length) {
      toast.info('No invoice data to export');
      return;
    }
    const headers = ['Invoice #', 'Date', 'Client', 'Status', 'Subtotal', 'Discount', 'GST', 'Grand Total'];
    const rows = invoices.map((inv) => [
      inv.invoiceNumber || '',
      new Date(inv.date || inv.createdAt).toLocaleDateString('en-IN'),
      inv.client?.name || 'N/A',
      inv.paymentStatus || 'pending',
      (inv.subtotal || 0).toFixed(2),
      (inv.totalDiscount || 0).toFixed(2),
      (inv.totalGst || 0).toFixed(2),
      (inv.grandTotal || 0).toFixed(2),
    ]);
    const csv = [headers, ...rows]
      .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `branch-report-${activeBranchId}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Report exported as CSV');
  };

  if (isLoading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p className="text-muted small mt-2">Loading analytics &amp; reports...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="ui-card p-4 border-danger">
        <div className="d-flex align-items-center gap-2 text-danger fw-semibold mb-2">
          <AlertTriangle size={18} />
          <span>Error Loading Report</span>
        </div>
        <p className="small text-muted mb-3">{error}</p>
        <Button variant="outline-danger" size="sm" onClick={() => window.location.reload()}>
          Retry
        </Button>
      </div>
    );
  }

  if (!companies.length || !activeBranchId || !reportData) {
    return (
      <Card>
        <EmptyState
          title="No branch data available yet"
          description="Create a company and branch first to view your Billing Dashboard & Analytics."
          action={
            <Link to="/companies" className="btn btn-accent btn-sm">
              Go to Companies
            </Link>
          }
        />
      </Card>
    );
  }

  const totalRevenue = safeGet(reportData, 'summary.totalRevenue', 0);
  const totalInvoices = safeGet(reportData, 'summary.totalInvoices', 0);
  const avgInvoiceValue = safeGet(reportData, 'summary.avgInvoiceValue', 0);
  const totalClients = safeGet(reportData, 'clientInsights.totalClients', 0);
  const regularClients = safeGet(reportData, 'clientInsights.regularClients', 0);
  const nonRegularClients = Math.max(0, totalClients - regularClients);
  const regularPct = safeGet(reportData, 'clientInsights.regularClientsRevenuePercentage', 0);
  const topClients = safeGet(reportData, 'topClients', []);

  // Build smooth SVG line/area points
  const chartW = 560;
  const chartH = 200;
  const padL = 48;
  const padR = 20;
  const baseLineY = 170;
  const plotH = 140;
  const maxTrend = Math.max(1, ...analytics.monthlySeries.map((m) => m.total));

  const seriesPoints = analytics.monthlySeries.map((m, idx) => {
    const x =
      analytics.monthlySeries.length === 1
        ? (padL + chartW - padR) / 2
        : padL + (idx / (analytics.monthlySeries.length - 1)) * (chartW - padL - padR);
    return {
      x,
      label: m.label,
      totalVal: m.total,
      paidVal: m.paid,
      yTotal: baseLineY - (m.total / maxTrend) * plotH,
      yPaid: baseLineY - (m.paid / maxTrend) * plotH,
    };
  });

  const paidLinePath = buildSmoothPath(seriesPoints.map((p) => ({ x: p.x, y: p.yPaid })));
  const totalLinePath = buildSmoothPath(seriesPoints.map((p) => ({ x: p.x, y: p.yTotal })));
  const paidAreaPath =
    seriesPoints.length > 1
      ? `${paidLinePath} L ${seriesPoints[seriesPoints.length - 1].x} ${baseLineY} L ${seriesPoints[0].x} ${baseLineY} Z`
      : '';

  const maxBranchRev = Math.max(1, ...branchTotals.map((b) => b.revenue));

  const topClientColumns = [
    { key: 'name', header: 'Client Name', render: (c) => <span className="fw-semibold text-navy">{c.name}</span> },
    {
      key: 'type',
      header: 'Type',
      render: (c) => (
        <Badge variant={c.type === 'Regular' ? 'regular' : 'one-time'}>{c.type}</Badge>
      ),
    },
    { key: 'purchaseCount', header: 'Invoices', render: (c) => c.purchaseCount || 0 },
    {
      key: 'totalSpent',
      header: 'Total Billing',
      headerClassName: 'text-end',
      cellClassName: 'text-end fw-semibold',
      render: (c) => formatCurrency(c.totalSpent),
    },
  ];

  return (
    <div className="d-flex flex-column gap-3">
      {/* Header & Filters */}
      <div className="d-flex flex-column flex-xl-row justify-content-between align-items-xl-center gap-3">
        <div>
          <h1 className="h4 fw-bold text-navy mb-0">Billing Dashboard / Analytics &amp; Reports</h1>
          <div className="small text-muted">
            {safeGet(reportData, 'branch.name', 'Branch')} · {safeGet(reportData, 'branch.location', '')}
          </div>
        </div>

        <div className="d-flex flex-wrap align-items-center gap-2 no-print">
          {companies.length > 1 && (
            <select
              className="form-select form-select-sm w-auto"
              value={activeCompanyId}
              onChange={(e) => handleCompanyChange(e.target.value)}
              aria-label="Select company"
            >
              {companies.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
          )}

          <select
            className="form-select form-select-sm w-auto"
            value={clientType}
            onChange={(e) => setClientType(e.target.value)}
            aria-label="Filter by client type"
          >
            <option value="all">All Clients</option>
            <option value="regular">Regular Clients</option>
            <option value="non-regular">One-Time Clients</option>
          </select>

          {branches.length > 0 && (
            <select
              className="form-select form-select-sm w-auto"
              value={activeBranchId}
              onChange={(e) => handleBranchChange(e.target.value)}
              aria-label="Select branch"
            >
              {branches.map((b) => (
                <option key={b._id} value={b._id}>
                  Branch: {b.name}
                </option>
              ))}
            </select>
          )}

          <select
            className="form-select form-select-sm w-auto"
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            aria-label="Select date range"
          >
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
            <option value="90d">Last 90 Days</option>
            <option value="custom">Custom Range</option>
          </select>

          {dateRange === 'custom' && (
            <div className="d-flex gap-2">
              <input
                type="date"
                className="form-control form-control-sm"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
              <input
                type="date"
                className="form-control form-control-sm"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
          )}

          <Button variant="secondary" size="sm" onClick={() => window.print()} icon={<Printer size={15} />}>
            Print Report
          </Button>
          <Button variant="primary" size="sm" onClick={handleExportCSV} icon={<Download size={15} />}>
            Export CSV
          </Button>
        </div>
      </div>

      {/* 5 Stat Cards */}
      <div className="row g-3">
        <div className="col-6 col-md-4 col-xl">
          <StatCard
            title="Total Revenue"
            value={formatCurrency(totalRevenue)}
            subtitle={`${safeGet(reportData, 'summary.totalDays', 30)}d period`}
            icon={<IndianRupee size={19} />}
            tone="green"
          />
        </div>
        <div className="col-6 col-md-4 col-xl">
          <StatCard
            title="Total Invoices Issued"
            value={totalInvoices}
            subtitle={`${analytics.paidCount} Paid · ${analytics.pendingCount} Pending · ${analytics.overdueCount} Overdue`}
            icon={<FileText size={19} />}
            tone="blue"
          />
        </div>
        <div className="col-6 col-md-4 col-xl">
          <StatCard
            title="Total Clients"
            value={totalClients}
            subtitle={`${regularClients} Regular · ${nonRegularClients} One-Time`}
            icon={<Users size={19} />}
            tone="cyan"
          />
        </div>
        <div className="col-6 col-md-6 col-xl">
          <StatCard
            title="Average Invoice Value"
            value={formatCurrency(avgInvoiceValue)}
            subtitle="Per issued invoice"
            icon={<TrendingUp size={19} />}
            tone="amber"
          />
        </div>
        <div className="col-12 col-md-6 col-xl">
          <StatCard
            title="Collection Rate"
            value={`${analytics.collectionRate}%`}
            subtitle="Paid vs total billed"
            icon={<Percent size={19} />}
            tone="green"
          />
        </div>
      </div>

      {/* Charts Row */}
      <div className="row g-3">
        <div className="col-12 col-lg-7">
          <Card title="Revenue Overview & Invoice Trends" className="h-100">
            {analytics.monthlySeries.length === 0 ? (
              <EmptyState
                title="No trend data yet"
                description="Create invoices in this branch to see monthly revenue trends."
              />
            ) : (
              <div>
                <div className="d-flex gap-3 small mb-2">
                  <span className="d-inline-flex align-items-center gap-1">
                    <span className="rounded-circle d-inline-block" style={{ width: 8, height: 8, background: '#16a34a' }} />
                    Paid Invoices
                  </span>
                  <span className="d-inline-flex align-items-center gap-1">
                    <span className="rounded-circle d-inline-block" style={{ width: 8, height: 8, background: '#2563eb' }} />
                    Total Billed
                  </span>
                </div>
                <div className="w-100 overflow-hidden">
                  <svg viewBox={`0 0 ${chartW} ${chartH}`} className="w-100" style={{ height: '210px' }}>
                    <defs>
                      <linearGradient id="paidFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#16a34a" stopOpacity="0.24" />
                        <stop offset="100%" stopColor="#16a34a" stopOpacity="0.02" />
                      </linearGradient>
                    </defs>
                    {[0, 0.25, 0.5, 0.75, 1].map((t) => {
                      const y = baseLineY - t * plotH;
                      return (
                        <g key={t}>
                          <line x1={padL} y1={y} x2={chartW - padR} y2={y} stroke="#e2e8f0" strokeDasharray="3 3" />
                          <text x={padL - 6} y={y + 4} textAnchor="end" fontSize="10" fill="#94a3b8">
                            {formatCurrency(Math.round(maxTrend * t))}
                          </text>
                        </g>
                      );
                    })}

                    {paidAreaPath && <path d={paidAreaPath} fill="url(#paidFill)" />}
                    {totalLinePath && (
                      <path d={totalLinePath} fill="none" stroke="#2563eb" strokeWidth="2.5" />
                    )}
                    {paidLinePath && (
                      <path d={paidLinePath} fill="none" stroke="#16a34a" strokeWidth="2.5" />
                    )}

                    {seriesPoints.map((p, idx) => (
                      <g key={idx}>
                        <circle cx={p.x} cy={p.yTotal} r="4" fill="#ffffff" stroke="#2563eb" strokeWidth="2" />
                        <circle cx={p.x} cy={p.yPaid} r="4" fill="#ffffff" stroke="#16a34a" strokeWidth="2" />
                        <text x={p.x} y="190" textAnchor="middle" fontSize="11" fill="#64748b">
                          {p.label}
                        </text>
                      </g>
                    ))}
                  </svg>
                </div>
              </div>
            )}
          </Card>
        </div>

        <div className="col-12 col-lg-5">
          <Card title="Revenue by Branch" className="h-100">
            {branchTotals.length === 0 ? (
              <EmptyState title="No branch revenue data" />
            ) : (
              <div className="d-flex flex-column gap-3">
                {branchTotals.map((b, idx) => {
                  const pct = Math.round((b.revenue / maxBranchRev) * 100);
                  return (
                    <div key={b.id}>
                      <div className="d-flex justify-content-between small mb-1">
                        <span className="fw-medium text-navy text-truncate">{b.name}</span>
                        <span className="fw-semibold">{formatCurrency(b.revenue)}</span>
                      </div>
                      <div className="progress" style={{ height: '10px', backgroundColor: '#f1f5f9' }}>
                        <div
                          className="progress-bar"
                          role="progressbar"
                          style={{
                            width: `${pct}%`,
                            backgroundColor: idx === 0 ? '#2563eb' : '#0d9488',
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </div>
      </div>

      {/* Bottom Row: Client Mix + Top Clients & Invoice Status + Quick Actions */}
      <div className="row g-3">
        <div className="col-12 col-lg-6">
          <Card title="Client Breakdown & Top 5 Billing Clients" className="h-100" bodyClassName="p-0">
            <div className="p-3 border-bottom d-flex flex-wrap align-items-center gap-4">
              <svg width="84" height="84" viewBox="0 0 36 36">
                <circle cx="18" cy="18" r="14" fill="none" stroke="#0d9488" strokeWidth="5" />
                <circle
                  cx="18"
                  cy="18"
                  r="14"
                  fill="none"
                  stroke="#2563eb"
                  strokeWidth="5"
                  strokeDasharray={`${regularPct} ${100 - regularPct}`}
                  strokeDashoffset="25"
                />
              </svg>
              <div className="small">
                <div className="d-flex align-items-center gap-2 mb-1">
                  <span className="rounded-circle d-inline-block" style={{ width: 10, height: 10, background: '#2563eb' }} />
                  <span>
                    Regular Clients: <strong>{regularPct}%</strong> ({regularClients})
                  </span>
                </div>
                <div className="d-flex align-items-center gap-2">
                  <span className="rounded-circle d-inline-block" style={{ width: 10, height: 10, background: '#0d9488' }} />
                  <span>
                    One-Time Clients: <strong>{100 - regularPct}%</strong> ({nonRegularClients})
                  </span>
                </div>
              </div>
            </div>

            <DataTable
              columns={topClientColumns}
              data={topClients}
              keyField="name"
              emptyTitle="No client billing data yet"
              emptyDescription="Top clients will appear once invoices are recorded."
            />
          </Card>
        </div>

        <div className="col-12 col-lg-6">
          <Card title="Invoice Status & Aging Summary" className="h-100">
            <div className="d-flex flex-column gap-3 mb-4">
              {[
                { label: 'Paid', amount: analytics.paidAmount, color: '#16a34a' },
                { label: 'Pending', amount: analytics.pendingAmount, color: '#d97706' },
                { label: 'Overdue', amount: analytics.overdueAmount, color: '#dc2626' },
              ].map((row) => {
                const pct =
                  analytics.totalBilled > 0
                    ? Math.round((row.amount / analytics.totalBilled) * 1000) / 10
                    : 0;
                return (
                  <div key={row.label}>
                    <div className="d-flex justify-content-between small mb-1">
                      <span className="fw-medium">{row.label}</span>
                      <span>
                        <strong>{pct}%</strong> · {formatCurrency(row.amount)}
                      </span>
                    </div>
                    <div className="progress" style={{ height: '10px', backgroundColor: '#f1f5f9' }}>
                      <div
                        className="progress-bar"
                        style={{ width: `${pct}%`, backgroundColor: row.color }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="border-top pt-3">
              <div className="small fw-bold text-navy mb-2">Quick Actions</div>
              <div className="row g-2">
                <div className="col-12 col-sm-4">
                  <button
                    type="button"
                    className="btn btn-light border w-100 text-start p-2 h-100"
                    disabled
                    title="Requires POST /api/companies/:companyId/reminders"
                  >
                    <Bell size={15} className="text-primary mb-1" />
                    <div className="small fw-semibold">Send Reminders</div>
                    <div className="text-muted" style={{ fontSize: '0.7rem' }}>Coming soon</div>
                  </button>
                </div>
                <div className="col-12 col-sm-4">
                  <button
                    type="button"
                    className="btn btn-light border w-100 text-start p-2 h-100"
                    disabled
                    title="Requires GET /api/companies/:companyId/tax-summary"
                  >
                    <FileSpreadsheet size={15} className="text-primary mb-1" />
                    <div className="small fw-semibold">Tax Summary</div>
                    <div className="text-muted" style={{ fontSize: '0.7rem' }}>Coming soon</div>
                  </button>
                </div>
                <div className="col-12 col-sm-4">
                  <button
                    type="button"
                    onClick={handleExportCSV}
                    className="btn btn-light border w-100 text-start p-2 h-100"
                  >
                    <Download size={15} className="text-primary mb-1" />
                    <div className="small fw-semibold">Download Report</div>
                    <div className="text-muted" style={{ fontSize: '0.7rem' }}>Export CSV</div>
                  </button>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default BranchPerformanceReport;
