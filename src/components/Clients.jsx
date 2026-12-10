import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import {
  Users,
  UserCheck,
  UserPlus,
  Search,
  Plus,
  Pencil,
  Trash2,
  Star,
} from 'lucide-react';
import {
  StatCard,
  Card,
  DataTable,
  Badge,
  Button,
  Modal,
  ConfirmModal,
  FormInput,
  ActionMenu,
} from './ui';

const Clients = () => {
  const { companyId } = useParams();
  const [clients, setClients] = useState([]);
  const [company, setCompany] = useState(null);
  const [branches, setBranches] = useState([]);
  const [categories, setCategories] = useState([]);
  const [subcategories, setSubcategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const [regularModal, setRegularModal] = useState({
    show: false,
    clientId: null,
    discount: '0',
  });

  const [confirmDelete, setConfirmDelete] = useState({
    show: false,
    client: null,
  });

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    branch: '',
    categoryId: '',
    subcategoryId: '',
    isRegular: false,
    discountPercentage: 0,
  });

  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        setError(null);
        if (companyId) localStorage.setItem('activeCompanyId', companyId);

        const [clientsRes, companyRes, branchesRes] = await Promise.all([
          axios.get(`/api/companies/${companyId}/clients`),
          axios.get(`/api/companies/${companyId}`),
          axios.get(`/api/companies/${companyId}/branches`),
        ]);
        setClients(clientsRes.data);
        setCompany(companyRes.data);
        setBranches(branchesRes.data);
      } catch (err) {
        console.error('Error fetching data:', err);
        setError('Failed to load clients. Please try again.');
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [companyId]);

  useEffect(() => {
    if (formData.branch) {
      const selectedBranch = branches.find((b) => b._id === formData.branch);
      if (selectedBranch) {
        const activeCategories =
          selectedBranch.categories?.filter((cat) => !cat.deletedAt) || [];
        setCategories(activeCategories);
      }
    } else {
      setCategories([]);
      setSubcategories([]);
    }
  }, [formData.branch, branches]);

  useEffect(() => {
    if (formData.categoryId) {
      const selectedCategory = categories.find(
        (cat) => cat._id === formData.categoryId
      );
      if (selectedCategory) {
        const activeSubcategories =
          selectedCategory.subcategories?.filter((sub) => !sub.deletedAt) || [];
        setSubcategories(activeSubcategories);
      }
    } else {
      setSubcategories([]);
    }
  }, [formData.categoryId, categories]);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => {
      const next = { ...prev, [name]: type === 'checkbox' ? checked : value };
      if (name === 'branch') {
        next.categoryId = '';
        next.subcategoryId = '';
      } else if (name === 'categoryId') {
        next.subcategoryId = '';
      }
      return next;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setIsSubmitting(true);
      if (isEditing) {
        const { data } = await axios.put(
          `/api/companies/${companyId}/clients/${formData._id}`,
          formData
        );
        setClients((prev) => prev.map((c) => (c._id === formData._id ? data : c)));
        toast.success('Client updated successfully!');
      } else {
        const { data } = await axios.post(
          `/api/companies/${companyId}/clients`,
          formData
        );
        setClients((prev) => [...prev, data]);
        toast.success('Client created successfully!');
      }
      setIsModalOpen(false);
    } catch (err) {
      console.error('Error saving client:', err);
      toast.error(err.response?.data?.message || 'Failed to save client');
    } finally {
      setIsSubmitting(false);
    }
  };

  const openEditModal = (client) => {
    setFormData({
      ...client,
      discountPercentage: client.discountPercentage || 0,
    });
    setIsEditing(true);
    setIsModalOpen(true);
  };

  const openCreateModal = () => {
    setFormData({
      name: '',
      email: '',
      phone: '',
      address: '',
      branch: '',
      categoryId: '',
      subcategoryId: '',
      isRegular: false,
      discountPercentage: 0,
    });
    setIsEditing(false);
    setIsModalOpen(true);
  };

  const handleMarkAsRegularSubmit = async (e) => {
    e.preventDefault();
    const discountValue = Math.min(
      100,
      Math.max(0, parseFloat(regularModal.discount) || 0)
    );
    try {
      setIsSubmitting(true);
      const { data } = await axios.patch(
        `/api/companies/${companyId}/clients/${regularModal.clientId}/regular`,
        { discountPercentage: discountValue }
      );
      setClients((prev) =>
        prev.map((c) => (c._id === regularModal.clientId ? data : c))
      );
      toast.success('Client marked as regular!');
      setRegularModal({ show: false, clientId: null, discount: '0' });
    } catch (err) {
      console.error('Error marking client as regular:', err);
      toast.error('Failed to update client status');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteClient = async () => {
    if (!confirmDelete.client) return;
    try {
      setIsSubmitting(true);
      await axios.delete(
        `/api/companies/${companyId}/clients/${confirmDelete.client._id}`
      );
      setClients((prev) =>
        prev.filter((c) => c._id !== confirmDelete.client._id)
      );
      toast.success('Client deleted successfully!');
      setConfirmDelete({ show: false, client: null });
    } catch (err) {
      console.error('Error deleting client:', err);
      toast.error('Failed to delete client');
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredClients = clients.filter((client) => {
    const matchesSearch =
      (client.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (client.phone || '').includes(searchTerm) ||
      (client.email || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter =
      filter === 'all' ||
      (filter === 'regular' && client.isRegular) ||
      (filter === 'non-regular' && !client.isRegular);
    return matchesSearch && matchesFilter;
  });

  const getBranchName = (branchId) => {
    const branch = branches.find((b) => b._id === branchId);
    return branch ? `${branch.name}${branch.location ? ` · ${branch.location}` : ''}` : 'N/A';
  };

  const getSelectedSubcategoryGST = () => {
    if (!formData.subcategoryId) return 0;
    const sub = subcategories.find((s) => s._id === formData.subcategoryId);
    return sub ? sub.gst || 0 : 0;
  };

  const regularCount = clients.filter((c) => c.isRegular).length;
  const oneTimeCount = clients.length - regularCount;

  const columns = [
    {
      key: 'name',
      header: 'Client',
      render: (client) => (
        <div>
          <Link
            to={`/companies/${companyId}/clients/${client._id}`}
            className="fw-semibold text-navy text-decoration-none"
          >
            {client.name}
          </Link>
          {client.address && (
            <div className="small text-muted text-truncate" style={{ maxWidth: 220 }}>
              {client.address}
            </div>
          )}
        </div>
      ),
    },
    { key: 'phone', header: 'Phone' },
    { key: 'email', header: 'Email', render: (c) => c.email || '—' },
    { key: 'branch', header: 'Branch', render: (c) => getBranchName(c.branch) },
    {
      key: 'type',
      header: 'Type',
      render: (c) => (
        <Badge variant={c.isRegular ? 'regular' : 'one-time'}>
          {c.isRegular ? `Regular (${c.discountPercentage}%)` : 'One-Time'}
        </Badge>
      ),
    },
    {
      key: 'gst',
      header: 'GST Rate',
      render: (c) => `${c.gstFromSubcategory || 0}%`,
    },
    {
      key: 'actions',
      header: 'Actions',
      headerClassName: 'text-end',
      cellClassName: 'text-end',
      render: (client) => (
        <ActionMenu
          ariaLabel={`Actions for ${client.name}`}
          items={[
            {
              label: 'Edit',
              icon: <Pencil size={14} />,
              onClick: () => openEditModal(client),
            },
            ...(!client.isRegular
              ? [
                  {
                    label: 'Mark as Regular',
                    icon: <Star size={14} />,
                    onClick: () =>
                      setRegularModal({
                        show: true,
                        clientId: client._id,
                        discount: '0',
                      }),
                  },
                ]
              : []),
            {
              label: 'Delete',
              icon: <Trash2 size={14} />,
              danger: true,
              onClick: () => setConfirmDelete({ show: true, client }),
            },
          ]}
        />
      ),
    },
  ];

  return (
    <div className="d-flex flex-column gap-3">
      {/* Header */}
      <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-2">
        <div>
          <h1 className="h4 fw-bold text-navy mb-0">
            Client Management {company ? `— ${company.name}` : ''}
          </h1>
          <div className="small text-muted">Manage regular and one-time clients</div>
        </div>
        <Button onClick={openCreateModal} variant="accent" icon={<Plus size={16} />}>
          Add Client
        </Button>
      </div>

      {/* Stat Cards */}
      <div className="row g-3">
        <div className="col-12 col-sm-4">
          <StatCard
            title="Total Clients"
            value={clients.length}
            icon={<Users size={20} />}
            tone="blue"
          />
        </div>
        <div className="col-6 col-sm-4">
          <StatCard
            title="Regular Clients"
            value={regularCount}
            icon={<UserCheck size={20} />}
            tone="green"
          />
        </div>
        <div className="col-6 col-sm-4">
          <StatCard
            title="One-Time Clients"
            value={oneTimeCount}
            icon={<UserPlus size={20} />}
            tone="amber"
          />
        </div>
      </div>

      {error && (
        <div className="alert alert-danger d-flex justify-content-between align-items-center mb-0">
          <span>{error}</span>
          <Button size="sm" variant="outline-danger" onClick={() => window.location.reload()}>
            Retry
          </Button>
        </div>
      )}

      {/* Search & Filter + Table */}
      <Card bodyClassName="p-0">
        <div className="p-3 border-bottom d-flex flex-column flex-md-row justify-content-between gap-2">
          <div className="input-group" style={{ maxWidth: 380 }}>
            <span className="input-group-text bg-white">
              <Search size={15} className="text-muted" />
            </span>
            <input
              type="text"
              className="form-control"
              placeholder="Search clients by name, phone, or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="d-flex flex-wrap gap-2">
            {[
              { key: 'all', label: 'All' },
              { key: 'regular', label: 'Regular' },
              { key: 'non-regular', label: 'One-Time' },
            ].map((pill) => (
              <button
                key={pill.key}
                type="button"
                onClick={() => setFilter(pill.key)}
                className={`btn btn-sm ${
                  filter === pill.key ? 'btn-accent' : 'btn-outline-secondary'
                }`}
              >
                {pill.label}
              </button>
            ))}
          </div>
        </div>

        <DataTable
          columns={columns}
          data={filteredClients}
          loading={isLoading}
          emptyTitle="No clients found"
          emptyDescription="Add your first client or adjust your search filter."
          emptyAction={
            <Button size="sm" onClick={openCreateModal} icon={<Plus size={15} />}>
              Add Client
            </Button>
          }
          renderMobileCard={(client) => (
            <div className="ui-card p-3">
              <div className="d-flex justify-content-between align-items-start gap-2">
                <div className="min-w-0">
                  <Link
                    to={`/companies/${companyId}/clients/${client._id}`}
                    className="fw-bold text-navy text-decoration-none d-block text-truncate"
                  >
                    {client.name}
                  </Link>
                  <div className="small text-muted">
                    {client.phone} {client.email ? `· ${client.email}` : ''}
                  </div>
                  <div className="mt-2 d-flex flex-wrap gap-2 align-items-center">
                    <Badge variant={client.isRegular ? 'regular' : 'one-time'}>
                      {client.isRegular ? `Regular (${client.discountPercentage}%)` : 'One-Time'}
                    </Badge>
                    <span className="small text-muted">{getBranchName(client.branch)}</span>
                  </div>
                </div>
                <ActionMenu
                  items={[
                    { label: 'Edit', icon: <Pencil size={14} />, onClick: () => openEditModal(client) },
                    ...(!client.isRegular
                      ? [
                          {
                            label: 'Mark as Regular',
                            icon: <Star size={14} />,
                            onClick: () =>
                              setRegularModal({ show: true, clientId: client._id, discount: '0' }),
                          },
                        ]
                      : []),
                    {
                      label: 'Delete',
                      icon: <Trash2 size={14} />,
                      danger: true,
                      onClick: () => setConfirmDelete({ show: true, client }),
                    },
                  ]}
                />
              </div>
            </div>
          )}
        />
      </Card>

      {/* Create/Edit Client Modal */}
      <Modal
        show={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={isEditing ? 'Edit Client' : 'Add New Client'}
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={() => setIsModalOpen(false)} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button
              type="submit"
              form="client-modal-form"
              variant="primary"
              loading={isSubmitting}
              disabled={!formData.branch || !formData.categoryId || !formData.subcategoryId}
            >
              {isEditing ? 'Update Client' : 'Create Client'}
            </Button>
          </>
        }
      >
        <form id="client-modal-form" onSubmit={handleSubmit}>
          <div className="row g-2">
            <div className="col-md-6">
              <FormInput
                label="Client Name"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                required
              />
            </div>
            <div className="col-md-6">
              <FormInput
                label="Phone"
                name="phone"
                value={formData.phone}
                onChange={handleInputChange}
                required
              />
            </div>
            <div className="col-md-6">
              <FormInput
                label="Email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleInputChange}
              />
            </div>
            <div className="col-md-6">
              <FormInput
                label="Branch"
                name="branch"
                as="select"
                value={formData.branch}
                onChange={handleInputChange}
                options={[
                  { value: '', label: 'Select Branch' },
                  ...branches.map((b) => ({
                    value: b._id,
                    label: `${b.name}${b.location ? ` - ${b.location}` : ''}`,
                  })),
                ]}
                required
              />
            </div>
            <div className="col-md-6">
              <FormInput
                label="Category"
                name="categoryId"
                as="select"
                value={formData.categoryId}
                onChange={handleInputChange}
                disabled={!formData.branch}
                options={[
                  { value: '', label: 'Select Category' },
                  ...categories.map((c) => ({ value: c._id, label: c.name })),
                ]}
                required
              />
            </div>
            <div className="col-md-6">
              <FormInput
                label="Product / Subcategory"
                name="subcategoryId"
                as="select"
                value={formData.subcategoryId}
                onChange={handleInputChange}
                disabled={!formData.categoryId}
                options={[
                  { value: '', label: 'Select Product' },
                  ...subcategories.map((s) => ({
                    value: s._id,
                    label: `${s.name} (₹${s.price} - ${s.gst || 0}% GST)`,
                  })),
                ]}
                required
              />
            </div>
          </div>

          {formData.subcategoryId && (
            <div className="alert alert-info py-2 small">
              <strong>Service GST:</strong> {getSelectedSubcategoryGST()}% ·{' '}
              <strong>Company GST:</strong> {company?.gstNumber || 'Not Set'}
            </div>
          )}

          <div className="row g-2 align-items-center mb-2">
            <div className="col-md-6">
              <div className="form-check form-switch">
                <input
                  id="client-regular-switch"
                  name="isRegular"
                  className="form-check-input"
                  type="checkbox"
                  checked={formData.isRegular}
                  onChange={handleInputChange}
                />
                <label htmlFor="client-regular-switch" className="form-check-label">
                  Regular Client
                </label>
              </div>
            </div>
            {formData.isRegular && (
              <div className="col-md-6">
                <FormInput
                  label="Discount %"
                  name="discountPercentage"
                  type="number"
                  min="0"
                  max="100"
                  value={formData.discountPercentage}
                  onChange={handleInputChange}
                />
              </div>
            )}
          </div>

          <FormInput
            label="Address"
            name="address"
            as="textarea"
            rows={2}
            value={formData.address}
            onChange={handleInputChange}
          />
        </form>
      </Modal>

      {/* Mark as Regular Modal */}
      <Modal
        show={regularModal.show}
        onClose={() => setRegularModal({ show: false, clientId: null, discount: '0' })}
        title="Mark as Regular Client"
        size="sm"
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setRegularModal({ show: false, clientId: null, discount: '0' })}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button type="submit" form="regular-client-form" variant="primary" loading={isSubmitting}>
              Save
            </Button>
          </>
        }
      >
        <form id="regular-client-form" onSubmit={handleMarkAsRegularSubmit}>
          <FormInput
            label="Discount Percentage (0 - 100%)"
            name="discount"
            type="number"
            min="0"
            max="100"
            value={regularModal.discount}
            onChange={(e) => setRegularModal((prev) => ({ ...prev, discount: e.target.value }))}
            required
          />
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmModal
        show={confirmDelete.show}
        onClose={() => setConfirmDelete({ show: false, client: null })}
        onConfirm={handleDeleteClient}
        title="Delete Client"
        message={`Are you sure you want to delete "${confirmDelete.client?.name}"?`}
        loading={isSubmitting}
      />
    </div>
  );
};

export default Clients;
