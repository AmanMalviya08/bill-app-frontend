/** @format */

import React, { useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import {
  Building2,
  GitBranch,
  Tag,
  Package,
  Plus,
  Search,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Trash2,
  Users,
  FileText,
  BarChart3,
  PlusCircle,
  Mail,
  Phone,
  CheckCircle2,
} from "lucide-react";
import {
  Button,
  Card,
  StatCard,
  Badge,
  Modal,
  ConfirmModal,
  FormInput,
  EmptyState,
  ActionMenu,
} from "../components/ui";

const Companies = () => {
  const [searchParams] = useSearchParams();
  const [companies, setCompanies] = useState([]);
  const [branches, setBranches] = useState([]);
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [selectedBranch, setSelectedBranch] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedSubcategory, setSelectedSubcategory] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Mobile single-level drill-down state
  const [mobileLevel, setMobileLevel] = useState("companies");

  // Search states
  const [companySearch, setCompanySearch] = useState(searchParams.get("q") || "");
  const [branchSearch, setBranchSearch] = useState("");
  const [categorySearch, setCategorySearch] = useState("");
  const [productSearch, setProductSearch] = useState("");

  useEffect(() => {
    const q = searchParams.get("q");
    if (q !== null) setCompanySearch(q);
  }, [searchParams]);

  // Modal states
  const [isCompanyModalOpen, setIsCompanyModalOpen] = useState(false);
  const [isBranchModalOpen, setIsBranchModalOpen] = useState(false);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [isSubcategoryModalOpen, setIsSubcategoryModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [formErrors, setFormErrors] = useState({});

  // Delete confirmation modal state
  const [confirmState, setConfirmState] = useState({
    show: false,
    title: "",
    message: "",
    onConfirm: null,
  });

  // Related summary data
  const [companyClients, setCompanyClients] = useState([]);
  const [reportData, setReportData] = useState(null);

  // Form data states
  const [formData, setFormData] = useState({
    name: "",
    gstNumber: "",
    address: "",
    ownerName: "",
    phone: "",
    email: "",
    backgroundPhoto: null,
  });

  const [branchFormData, setBranchFormData] = useState({
    name: "",
    location: "",
    managerName: "",
    isDefault: false,
  });

  const [categoryFormData, setCategoryFormData] = useState({
    name: "",
    description: "",
  });

  const [subcategoryFormData, setSubcategoryFormData] = useState({
    name: "",
    description: "",
    price: 0,
    discount: 0,
    gst: 0,
  });

  // Fetch companies on mount
  useEffect(() => {
    const fetchCompanies = async () => {
      try {
        setIsLoading(true);
        const { data } = await axios.get("/api/companies");
        setCompanies(data);
      } catch (error) {
        console.error("Error fetching companies:", error);
        toast.error("Failed to load companies");
      } finally {
        setIsLoading(false);
      }
    };
    fetchCompanies();
  }, []);

  // Fetch branches & clients when company changes
  useEffect(() => {
    if (!selectedCompany) {
      setBranches([]);
      setCompanyClients([]);
      return;
    }

    const fetchBranches = async () => {
      try {
        setIsLoading(true);
        const { data } = await axios.get(
          `/api/companies/${selectedCompany._id}/branches`
        );
        setBranches(data);
        setSelectedBranch(null);
        setSelectedCategory(null);
        setSelectedSubcategory(null);
      } catch (error) {
        console.error("Error fetching branches:", error);
        toast.error("Failed to load branches");
      } finally {
        setIsLoading(false);
      }
    };

    const fetchClients = async () => {
      try {
        const { data } = await axios.get(
          `/api/companies/${selectedCompany._id}/clients`
        );
        setCompanyClients(data);
      } catch (error) {
        console.error("Error fetching clients:", error);
        toast.error("Failed to load clients");
      }
    };

    fetchBranches();
    fetchClients();
  }, [selectedCompany]);

  // Fetch branch report when branch changes
  useEffect(() => {
    if (!selectedCompany || !selectedBranch) {
      setReportData(null);
      return;
    }

    const fetchReportData = async () => {
      try {
        const { data } = await axios.get(
          `/api/companies/${selectedCompany._id}/branches/${selectedBranch._id}/report`
        );
        setReportData(data);
      } catch (error) {
        console.error("Error fetching report data:", error);
        toast.error("Failed to load report data");
      }
    };

    fetchReportData();
  }, [selectedCompany, selectedBranch]);

  const closeConfirm = () =>
    setConfirmState({ show: false, title: "", message: "", onConfirm: null });

  // Selection handlers (also advance mobile drill-down and sync active IDs)
  const handleSelectCompany = (company) => {
    setSelectedCompany(company);
    if (company?._id) localStorage.setItem("activeCompanyId", company._id);
    localStorage.removeItem("activeBranchId");
    setMobileLevel("branches");
  };

  const handleSelectBranch = (branch) => {
    setSelectedBranch(branch);
    if (branch?._id) localStorage.setItem("activeBranchId", branch._id);
    setSelectedCategory(null);
    setSelectedSubcategory(null);
    setMobileLevel("categories");
  };

  const handleSelectCategory = (category) => {
    setSelectedCategory(category);
    setSelectedSubcategory(null);
    setMobileLevel("products");
  };

  const handleMobileBack = () => {
    if (mobileLevel === "products") setMobileLevel("categories");
    else if (mobileLevel === "categories") setMobileLevel("branches");
    else if (mobileLevel === "branches") setMobileLevel("companies");
  };

  // Company CRUD
  const openCompanyModal = (company = null) => {
    setFormErrors({});
    if (company) {
      setFormData({ ...company, backgroundPhoto: null });
      setIsEditing(true);
    } else {
      setFormData({
        name: "",
        gstNumber: "",
        address: "",
        ownerName: "",
        phone: "",
        email: "",
        backgroundPhoto: null,
      });
      setIsEditing(false);
    }
    setIsCompanyModalOpen(true);
  };

  const handleCompanySubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      setFormErrors({ name: "Company name is required" });
      return;
    }

    try {
      setIsSubmitting(true);
      const formDataToSend = new FormData();
      for (const key in formData) {
        if (formData[key] !== null && formData[key] !== undefined) {
          formDataToSend.append(key, formData[key]);
        }
      }

      if (isEditing) {
        await axios.put(`/api/companies/${formData._id}`, formDataToSend);
        setCompanies((prev) =>
          prev.map((c) => (c._id === formData._id ? { ...c, ...formData } : c))
        );
        if (selectedCompany?._id === formData._id) {
          setSelectedCompany((prev) => ({ ...prev, ...formData }));
        }
        toast.success("Company updated successfully!");
      } else {
        const { data } = await axios.post("/api/companies", formDataToSend);
        setCompanies((prev) => [...prev, data]);
        toast.success("Company created successfully!");
      }
      setIsCompanyModalOpen(false);
    } catch (error) {
      console.error("Error saving company:", error);
      toast.error(`Failed to ${isEditing ? "update" : "create"} company`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const confirmDeleteCompany = (company) => {
    setConfirmState({
      show: true,
      title: "Delete Company",
      message: `Are you sure you want to delete "${company.name}"? This will delete all associated branches, categories, and products.`,
      onConfirm: async () => {
        try {
          setIsSubmitting(true);
          await axios.delete(`/api/companies/${company._id}`);
          setCompanies((prev) => prev.filter((c) => c._id !== company._id));
          if (selectedCompany?._id === company._id) {
            setSelectedCompany(null);
            setSelectedBranch(null);
            setSelectedCategory(null);
            setSelectedSubcategory(null);
            setBranches([]);
            setMobileLevel("companies");
          }
          toast.success("Company deleted successfully!");
          closeConfirm();
        } catch (error) {
          console.error("Error deleting company:", error);
          toast.error("Failed to delete company");
        } finally {
          setIsSubmitting(false);
        }
      },
    });
  };

  // Branch CRUD
  const openBranchModal = (branch = null) => {
    setFormErrors({});
    if (branch) {
      setBranchFormData(branch);
      setIsEditing(true);
    } else {
      setBranchFormData({
        name: "",
        location: "",
        managerName: "",
        isDefault: false,
      });
      setIsEditing(false);
    }
    setIsBranchModalOpen(true);
  };

  const handleBranchSubmit = async (e) => {
    e.preventDefault();
    if (!branchFormData.name.trim()) {
      setFormErrors({ name: "Branch name is required" });
      return;
    }

    try {
      setIsSubmitting(true);
      if (isEditing) {
        const { data } = await axios.put(
          `/api/companies/${selectedCompany._id}/branches/${branchFormData._id}`,
          branchFormData
        );
        setBranches((prev) =>
          prev.map((b) => (b._id === branchFormData._id ? data : b))
        );
        if (selectedBranch?._id === branchFormData._id) {
          setSelectedBranch(data);
        }
        toast.success("Branch updated successfully!");
      } else {
        const { data } = await axios.post(
          `/api/companies/${selectedCompany._id}/branches`,
          branchFormData
        );
        setBranches((prev) => [...prev, data]);
        toast.success("Branch created successfully!");
      }
      setIsBranchModalOpen(false);
    } catch (error) {
      console.error("Error saving branch:", error);
      toast.error(`Failed to ${isEditing ? "update" : "create"} branch`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const confirmDeleteBranch = (branch) => {
    setConfirmState({
      show: true,
      title: "Delete Branch",
      message: `Are you sure you want to delete "${branch.name}"? This will delete all associated categories and products.`,
      onConfirm: async () => {
        try {
          setIsSubmitting(true);
          await axios.delete(
            `/api/companies/${selectedCompany._id}/branches/${branch._id}`
          );
          setBranches((prev) => prev.filter((b) => b._id !== branch._id));
          if (selectedBranch?._id === branch._id) {
            setSelectedBranch(null);
            setSelectedCategory(null);
            setSelectedSubcategory(null);
            setMobileLevel("branches");
          }
          toast.success("Branch deleted successfully!");
          closeConfirm();
        } catch (error) {
          console.error("Error deleting branch:", error);
          toast.error("Failed to delete branch");
        } finally {
          setIsSubmitting(false);
        }
      },
    });
  };

  // Category CRUD
  const openCategoryModal = (category = null) => {
    setFormErrors({});
    if (category) {
      setCategoryFormData(category);
      setIsEditing(true);
    } else {
      setCategoryFormData({ name: "", description: "" });
      setIsEditing(false);
    }
    setIsCategoryModalOpen(true);
  };

  const handleCategorySubmit = async (e) => {
    e.preventDefault();
    if (!categoryFormData.name.trim()) {
      setFormErrors({ name: "Category name is required" });
      return;
    }

    try {
      setIsSubmitting(true);
      if (isEditing) {
        const { data } = await axios.put(
          `/api/companies/${selectedCompany._id}/branches/${selectedBranch._id}/categories/${categoryFormData._id}`,
          categoryFormData
        );
        setBranches((prev) =>
          prev.map((b) => (b._id === selectedBranch._id ? data : b))
        );
        setSelectedBranch(data);
        toast.success("Category updated successfully!");
      } else {
        const { data } = await axios.post(
          `/api/companies/${selectedCompany._id}/branches/${selectedBranch._id}/categories`,
          categoryFormData
        );
        setBranches((prev) =>
          prev.map((b) => (b._id === selectedBranch._id ? data : b))
        );
        setSelectedBranch(data);
        toast.success("Category created successfully!");
      }
      setIsCategoryModalOpen(false);
    } catch (error) {
      console.error("Error saving category:", error);
      toast.error(`Failed to ${isEditing ? "update" : "create"} category`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const confirmDeleteCategory = (category) => {
    setConfirmState({
      show: true,
      title: "Delete Category",
      message: `Are you sure you want to delete "${category.name}"? This will delete all associated products.`,
      onConfirm: async () => {
        try {
          setIsSubmitting(true);
          await axios.delete(
            `/api/companies/${selectedCompany._id}/branches/${selectedBranch._id}/categories/${category._id}`
          );
          const { data } = await axios.get(
            `/api/companies/${selectedCompany._id}/branches`
          );
          setBranches(data);
          const updatedBranch = data.find((b) => b._id === selectedBranch._id);
          setSelectedBranch(updatedBranch || null);
          if (selectedCategory?._id === category._id) {
            setSelectedCategory(null);
            setSelectedSubcategory(null);
            setMobileLevel("categories");
          }
          toast.success("Category deleted successfully!");
          closeConfirm();
        } catch (error) {
          console.error("Error deleting category:", error);
          toast.error("Failed to delete category");
        } finally {
          setIsSubmitting(false);
        }
      },
    });
  };

  // Product (Subcategory) CRUD
  const openSubcategoryModal = (subcategory = null) => {
    setFormErrors({});
    if (subcategory) {
      setSubcategoryFormData(subcategory);
      setIsEditing(true);
    } else {
      setSubcategoryFormData({
        name: "",
        description: "",
        price: 0,
        discount: 0,
        gst: 0,
      });
      setIsEditing(false);
    }
    setIsSubcategoryModalOpen(true);
  };

  const handleSubcategorySubmit = async (e) => {
    e.preventDefault();
    if (!subcategoryFormData.name.trim()) {
      setFormErrors({ name: "Product name is required" });
      return;
    }

    try {
      setIsSubmitting(true);
      if (isEditing) {
        const { data } = await axios.put(
          `/api/companies/${selectedCompany._id}/branches/${selectedBranch._id}/categories/${selectedCategory._id}/subcategories/${subcategoryFormData._id}`,
          subcategoryFormData
        );
        setBranches((prev) =>
          prev.map((b) => (b._id === selectedBranch._id ? data : b))
        );
        setSelectedBranch(data);
        setSelectedCategory(
          data.categories.find((c) => c._id === selectedCategory._id) || null
        );
        toast.success("Product updated successfully!");
      } else {
        const { data } = await axios.post(
          `/api/companies/${selectedCompany._id}/branches/${selectedBranch._id}/categories/${selectedCategory._id}/subcategories`,
          subcategoryFormData
        );
        setBranches((prev) =>
          prev.map((b) => (b._id === selectedBranch._id ? data : b))
        );
        setSelectedBranch(data);
        setSelectedCategory(
          data.categories.find((c) => c._id === selectedCategory._id) || null
        );
        toast.success("Product created successfully!");
      }
      setIsSubcategoryModalOpen(false);
    } catch (error) {
      console.error("Error saving product:", error);
      toast.error(`Failed to ${isEditing ? "update" : "create"} product`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const confirmDeleteSubcategory = (subcategory) => {
    setConfirmState({
      show: true,
      title: "Delete Product",
      message: `Are you sure you want to delete "${subcategory.name}"?`,
      onConfirm: async () => {
        try {
          setIsSubmitting(true);
          await axios.delete(
            `/api/companies/${selectedCompany._id}/branches/${selectedBranch._id}/categories/${selectedCategory._id}/subcategories/${subcategory._id}`
          );
          const { data } = await axios.get(
            `/api/companies/${selectedCompany._id}/branches`
          );
          setBranches(data);
          const updatedBranch = data.find((b) => b._id === selectedBranch._id);
          setSelectedBranch(updatedBranch || null);
          setSelectedCategory(
            updatedBranch?.categories.find(
              (c) => c._id === selectedCategory._id
            ) || null
          );
          if (selectedSubcategory?._id === subcategory._id) {
            setSelectedSubcategory(null);
          }
          toast.success("Product deleted successfully!");
          closeConfirm();
        } catch (error) {
          console.error("Error deleting product:", error);
          toast.error("Failed to delete product");
        } finally {
          setIsSubmitting(false);
        }
      },
    });
  };

  // Input handlers
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (formErrors[name]) setFormErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleBranchInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setBranchFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
    if (formErrors[name]) setFormErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleCategoryInputChange = (e) => {
    const { name, value } = e.target;
    setCategoryFormData((prev) => ({ ...prev, [name]: value }));
    if (formErrors[name]) setFormErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleSubcategoryInputChange = (e) => {
    const { name, value } = e.target;
    setSubcategoryFormData((prev) => ({
      ...prev,
      [name]:
        name === "price" || name === "discount" || name === "gst"
          ? parseFloat(value) || 0
          : value,
    }));
    if (formErrors[name]) setFormErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const calculateFinalPrice = (price, discount, gst) => {
    const priceNum = parseFloat(price) || 0;
    const discountNum = parseFloat(discount) || 0;
    const gstNum = parseFloat(gst) || 0;
    const discounted = priceNum - (priceNum * discountNum) / 100;
    return (discounted + (discounted * gstNum) / 100).toFixed(2);
  };

  // Filtered lists
  const filteredCompanies = companies.filter((c) =>
    `${c.name} ${c.ownerName || ""} ${c.gstNumber || ""}`
      .toLowerCase()
      .includes(companySearch.toLowerCase())
  );

  const filteredBranches = branches.filter((b) =>
    `${b.name} ${b.location || ""} ${b.managerName || ""}`
      .toLowerCase()
      .includes(branchSearch.toLowerCase())
  );

  const activeCategories =
    selectedBranch?.categories?.filter((c) => !c.deletedAt) || [];
  const filteredCategories = activeCategories.filter((c) =>
    `${c.name} ${c.description || ""}`
      .toLowerCase()
      .includes(categorySearch.toLowerCase())
  );

  const activeProducts =
    selectedCategory?.subcategories?.filter((s) => !s.deletedAt) || [];
  const filteredProducts = activeProducts.filter((s) =>
    `${s.name} ${s.description || ""}`
      .toLowerCase()
      .includes(productSearch.toLowerCase())
  );

  const kpiCards = [
    {
      label: "Total Companies",
      value: companies.length,
      sub: selectedCompany ? `${selectedCompany.name} selected` : "Select a company",
      icon: <Building2 size={20} style={{ color: "#2563eb" }} />,
      iconBg: "#eff6ff",
    },
    {
      label: "Total Branches",
      value: selectedCompany ? branches.length : "—",
      sub: selectedBranch ? `${selectedBranch.name} selected` : "Select a branch",
      icon: <GitBranch size={20} style={{ color: "#16a34a" }} />,
      iconBg: "#f0fdf4",
    },
    {
      label: "Total Categories",
      value: selectedBranch ? activeCategories.length : "—",
      sub: selectedCategory ? `${selectedCategory.name} selected` : "Select a category",
      icon: <Tag size={20} style={{ color: "#d97706" }} />,
      iconBg: "#fffbeb",
    },
    {
      label: "Total Products",
      value: selectedCategory ? activeProducts.length : "—",
      sub: selectedCategory ? `In ${selectedCategory.name}` : "Select a category",
      icon: <Package size={20} style={{ color: "#0284c7" }} />,
      iconBg: "#f0f9ff",
    },
  ];

  return (
    <div className="d-flex flex-column gap-3">
      {/* Page Title & Breadcrumbs */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-2">
        <div>
          <h1 className="h4 fw-bold text-navy mb-1">Billing Dashboard</h1>
          <nav aria-label="breadcrumb">
            <ol className="breadcrumb mb-0 small">
              <li className="breadcrumb-item">
                <button
                  type="button"
                  className="btn btn-link p-0 text-decoration-none small"
                  onClick={() => setMobileLevel("companies")}
                >
                  Companies
                </button>
              </li>
              {selectedCompany && (
                <li className="breadcrumb-item">
                  <button
                    type="button"
                    className="btn btn-link p-0 text-decoration-none small"
                    onClick={() => setMobileLevel("branches")}
                  >
                    {selectedCompany.name}
                  </button>
                </li>
              )}
              {selectedBranch && (
                <li className="breadcrumb-item">
                  <button
                    type="button"
                    className="btn btn-link p-0 text-decoration-none small"
                    onClick={() => setMobileLevel("categories")}
                  >
                    {selectedBranch.name}
                  </button>
                </li>
              )}
              {selectedCategory && (
                <li className="breadcrumb-item active" aria-current="page">
                  {selectedCategory.name}
                </li>
              )}
            </ol>
          </nav>
        </div>

        {/* Mobile Back Button */}
        {mobileLevel !== "companies" && (
          <div className="d-md-none">
            <Button
              variant="secondary"
              size="sm"
              onClick={handleMobileBack}
              icon={<ChevronLeft size={16} />}
            >
              Back
            </Button>
          </div>
        )}
      </div>

      {/* Top KPI Row */}
      <div className="row g-3">
        <div className="col-6 col-lg-3">
          <StatCard
            title="Total Companies"
            value={companies.length}
            subtitle={selectedCompany ? `${selectedCompany.name} selected` : "Select a company"}
            icon={<Building2 size={20} />}
            tone="blue"
          />
        </div>
        <div className="col-6 col-lg-3">
          <StatCard
            title="Total Branches"
            value={selectedCompany ? branches.length : "—"}
            subtitle={selectedBranch ? `${selectedBranch.name} selected` : "Select a branch"}
            icon={<GitBranch size={20} />}
            tone="green"
          />
        </div>
        <div className="col-6 col-lg-3">
          <StatCard
            title="Total Categories"
            value={selectedBranch ? activeCategories.length : "—"}
            subtitle={selectedCategory ? `${selectedCategory.name} selected` : "Select a category"}
            icon={<Tag size={20} />}
            tone="amber"
          />
        </div>
        <div className="col-6 col-lg-3">
          <StatCard
            title="Total Products"
            value={selectedCategory ? activeProducts.length : "—"}
            subtitle={selectedCategory ? `In ${selectedCategory.name}` : "Select a category"}
            icon={<Package size={20} />}
            tone="cyan"
          />
        </div>
      </div>

      {/* 4-Level Explorer: Desktop 4-col, Tablet 2-col, Mobile 1-level drill-down */}
      <div className="row g-3">
        {/* Companies Column */}
        <div
          className={`col-12 col-md-6 col-lg-3 ${
            mobileLevel !== "companies" ? "d-none d-md-block" : ""
          }`}
        >
          <Card
            title="Companies"
            actions={
              <Button
                size="sm"
                variant="accent"
                onClick={() => openCompanyModal()}
                disabled={isLoading}
                icon={<Plus size={15} />}
              >
                Add
              </Button>
            }
            className="h-100"
          >
            <div className="input-group input-group-sm mb-3">
              <span className="input-group-text bg-white">
                <Search size={14} className="text-muted" />
              </span>
              <input
                type="text"
                className="form-control"
                placeholder="Search companies..."
                value={companySearch}
                onChange={(e) => setCompanySearch(e.target.value)}
              />
            </div>

            {isLoading && companies.length === 0 ? (
              <div className="text-center py-5">
                <div className="spinner-border spinner-border-sm text-navy" />
              </div>
            ) : filteredCompanies.length === 0 ? (
              <EmptyState
                icon={<Building2 size={28} className="text-muted" />}
                title="No companies found"
                description={companySearch ? "Try another search term" : "Add your first company"}
              />
            ) : (
              <div className="d-flex flex-column gap-2 overflow-auto" style={{ maxHeight: "520px" }}>
                {filteredCompanies.map((company) => {
                  const isSelected = selectedCompany?._id === company._id;
                  return (
                    <div
                      key={company._id}
                      className={`ui-card ui-card-selectable p-3 ${
                        isSelected ? "ui-card-selected" : ""
                      }`}
                      onClick={() => handleSelectCompany(company)}
                    >
                      <div className="d-flex justify-content-between align-items-start gap-2">
                        <div className="min-w-0">
                          <div className="fw-bold text-navy text-truncate">{company.name}</div>
                          {company.ownerName && (
                            <div className="small text-muted text-truncate">{company.ownerName}</div>
                          )}
                          {company.email && (
                            <div className="small text-muted d-flex align-items-center gap-1 mt-1 text-truncate">
                              <Mail size={12} /> <span className="text-truncate">{company.email}</span>
                            </div>
                          )}
                          {company.phone && (
                            <div className="small text-muted d-flex align-items-center gap-1">
                              <Phone size={12} /> <span>{company.phone}</span>
                            </div>
                          )}
                        </div>
                        <ActionMenu
                          ariaLabel={`Actions for ${company.name}`}
                          items={[
                            {
                              label: "Edit",
                              icon: <Pencil size={14} />,
                              onClick: () => openCompanyModal(company),
                            },
                            {
                              label: "Delete",
                              icon: <Trash2 size={14} />,
                              danger: true,
                              onClick: () => confirmDeleteCompany(company),
                            },
                          ]}
                        />
                      </div>
                      {isSelected && (
                        <div className="mt-2 pt-2 border-top small text-muted">
                          <div><strong>GST:</strong> {company.gstNumber || "N/A"}</div>
                          {company.address && <div><strong>Address:</strong> {company.address}</div>}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </div>

        {/* Branches Column */}
        <div
          className={`col-12 col-md-6 col-lg-3 ${
            mobileLevel !== "branches" ? "d-none d-md-block" : ""
          }`}
        >
          <Card
            title={selectedCompany ? `${selectedCompany.name} Branches` : "Branches"}
            actions={
              selectedCompany && (
                <Button
                  size="sm"
                  variant="accent"
                  onClick={() => openBranchModal()}
                  disabled={isLoading}
                  icon={<Plus size={15} />}
                >
                  Add
                </Button>
              )
            }
            className="h-100"
          >
            {!selectedCompany ? (
              <EmptyState
                icon={<GitBranch size={28} className="text-muted" />}
                title="Select a company"
                description="Choose a company to view its branches"
              />
            ) : (
              <>
                <div className="input-group input-group-sm mb-3">
                  <span className="input-group-text bg-white">
                    <Search size={14} className="text-muted" />
                  </span>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Search branches..."
                    value={branchSearch}
                    onChange={(e) => setBranchSearch(e.target.value)}
                  />
                </div>

                {filteredBranches.length === 0 ? (
                  <EmptyState
                    icon={<GitBranch size={28} className="text-muted" />}
                    title="No branches found"
                    action={
                      <Button size="sm" onClick={() => openBranchModal()} icon={<Plus size={15} />}>
                        Add Branch
                      </Button>
                    }
                  />
                ) : (
                  <div className="d-flex flex-column gap-2 overflow-auto" style={{ maxHeight: "520px" }}>
                    {filteredBranches.map((branch) => {
                      const isSelected = selectedBranch?._id === branch._id;
                      const catCount =
                        branch.categories?.filter((c) => !c.deletedAt).length || 0;
                      return (
                        <div
                          key={branch._id}
                          className={`ui-card ui-card-selectable p-3 ${
                            isSelected ? "ui-card-selected" : ""
                          }`}
                          onClick={() => handleSelectBranch(branch)}
                        >
                          <div className="d-flex justify-content-between align-items-start gap-2">
                            <div className="min-w-0">
                              <div className="fw-bold text-navy text-truncate">{branch.name}</div>
                              {branch.location && (
                                <div className="small text-muted text-truncate">{branch.location}</div>
                              )}
                              {branch.isDefault && (
                                <div className="mt-1">
                                  <Badge variant="paid">Default</Badge>
                                </div>
                              )}
                            </div>
                            <ActionMenu
                              ariaLabel={`Actions for ${branch.name}`}
                              items={[
                                {
                                  label: "Edit",
                                  icon: <Pencil size={14} />,
                                  onClick: () => openBranchModal(branch),
                                },
                                {
                                  label: "Delete",
                                  icon: <Trash2 size={14} />,
                                  danger: true,
                                  onClick: () => confirmDeleteBranch(branch),
                                },
                              ]}
                            />
                          </div>
                          {isSelected && (
                            <div className="mt-2 pt-2 border-top small text-muted">
                              <div><strong>Manager:</strong> {branch.managerName || "N/A"}</div>
                              <div><strong>Categories:</strong> {catCount}</div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </>
            )}
          </Card>
        </div>

        {/* Categories Column */}
        <div
          className={`col-12 col-md-6 col-lg-3 ${
            mobileLevel !== "categories" ? "d-none d-md-block" : ""
          }`}
        >
          <Card
            title={selectedBranch ? `${selectedBranch.name} Categories` : "Categories"}
            actions={
              selectedBranch && (
                <Button
                  size="sm"
                  variant="accent"
                  onClick={() => openCategoryModal()}
                  disabled={isLoading}
                  icon={<Plus size={15} />}
                >
                  Add
                </Button>
              )
            }
            className="h-100"
          >
            {!selectedBranch ? (
              <EmptyState
                icon={<Tag size={28} className="text-muted" />}
                title="Select a branch"
                description="Choose a branch to view categories"
              />
            ) : (
              <>
                <div className="input-group input-group-sm mb-3">
                  <span className="input-group-text bg-white">
                    <Search size={14} className="text-muted" />
                  </span>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Search categories..."
                    value={categorySearch}
                    onChange={(e) => setCategorySearch(e.target.value)}
                  />
                </div>

                {filteredCategories.length === 0 ? (
                  <EmptyState
                    icon={<Tag size={28} className="text-muted" />}
                    title="No categories found"
                    action={
                      <Button size="sm" onClick={() => openCategoryModal()} icon={<Plus size={15} />}>
                        Add Category
                      </Button>
                    }
                  />
                ) : (
                  <div className="d-flex flex-column gap-2 overflow-auto" style={{ maxHeight: "520px" }}>
                    {filteredCategories.map((category) => {
                      const isSelected = selectedCategory?._id === category._id;
                      const prodCount =
                        category.subcategories?.filter((s) => !s.deletedAt).length || 0;
                      return (
                        <div
                          key={category._id}
                          className={`ui-card ui-card-selectable p-3 ${
                            isSelected ? "ui-card-selected" : ""
                          }`}
                          onClick={() => handleSelectCategory(category)}
                        >
                          <div className="d-flex justify-content-between align-items-start gap-2">
                            <div className="min-w-0">
                              <div className="fw-bold text-navy text-truncate">{category.name}</div>
                              {category.description && (
                                <div className="small text-muted text-truncate">{category.description}</div>
                              )}
                              <div className="small text-primary mt-1">
                                {prodCount} {prodCount === 1 ? "Product" : "Products"}
                              </div>
                            </div>
                            <ActionMenu
                              ariaLabel={`Actions for ${category.name}`}
                              items={[
                                {
                                  label: "Edit",
                                  icon: <Pencil size={14} />,
                                  onClick: () => openCategoryModal(category),
                                },
                                {
                                  label: "Delete",
                                  icon: <Trash2 size={14} />,
                                  danger: true,
                                  onClick: () => confirmDeleteCategory(category),
                                },
                              ]}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </>
            )}
          </Card>
        </div>

        {/* Products Column */}
        <div
          className={`col-12 col-md-6 col-lg-3 ${
            mobileLevel !== "products" ? "d-none d-md-block" : ""
          }`}
        >
          <Card
            title={selectedCategory ? `${selectedCategory.name} Products` : "Products"}
            actions={
              selectedCategory && (
                <Button
                  size="sm"
                  variant="accent"
                  onClick={() => openSubcategoryModal()}
                  disabled={isLoading}
                  icon={<Plus size={15} />}
                >
                  Add
                </Button>
              )
            }
            className="h-100"
          >
            {!selectedCategory ? (
              <EmptyState
                icon={<Package size={28} className="text-muted" />}
                title="Select a category"
                description="Choose a category to view products"
              />
            ) : (
              <>
                <div className="input-group input-group-sm mb-3">
                  <span className="input-group-text bg-white">
                    <Search size={14} className="text-muted" />
                  </span>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Search products..."
                    value={productSearch}
                    onChange={(e) => setProductSearch(e.target.value)}
                  />
                </div>

                {filteredProducts.length === 0 ? (
                  <EmptyState
                    icon={<Package size={28} className="text-muted" />}
                    title="No products found"
                    action={
                      <Button size="sm" onClick={() => openSubcategoryModal()} icon={<Plus size={15} />}>
                        Add Product
                      </Button>
                    }
                  />
                ) : (
                  <div className="d-flex flex-column gap-2 overflow-auto" style={{ maxHeight: "520px" }}>
                    {filteredProducts.map((subcategory) => {
                      const isSelected = selectedSubcategory?._id === subcategory._id;
                      return (
                        <div
                          key={subcategory._id}
                          className={`ui-card ui-card-selectable p-3 ${
                            isSelected ? "ui-card-selected" : ""
                          }`}
                          onClick={() => setSelectedSubcategory(subcategory)}
                        >
                          <div className="d-flex justify-content-between align-items-start gap-2">
                            <div className="min-w-0">
                              <div className="fw-bold text-navy text-truncate">{subcategory.name}</div>
                              {subcategory.description && (
                                <div className="small text-muted text-truncate">
                                  {subcategory.description}
                                </div>
                              )}
                              <div className="small mt-1">
                                <span className="fw-semibold text-navy">
                                  ₹{calculateFinalPrice(subcategory.price, subcategory.discount, subcategory.gst)}
                                </span>
                                <span className="text-muted ms-2">
                                  (Base ₹{subcategory.price} · GST {subcategory.gst || 0}%)
                                </span>
                              </div>
                            </div>
                            <ActionMenu
                              ariaLabel={`Actions for ${subcategory.name}`}
                              items={[
                                {
                                  label: "Edit",
                                  icon: <Pencil size={14} />,
                                  onClick: () => openSubcategoryModal(subcategory),
                                },
                                {
                                  label: "Delete",
                                  icon: <Trash2 size={14} />,
                                  danger: true,
                                  onClick: () => confirmDeleteSubcategory(subcategory),
                                },
                              ]}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </>
            )}
          </Card>
        </div>
      </div>

      {/* Detailed Company & Branch Overview + Quick Actions */}
      {selectedCompany && (
        <div className="d-flex flex-column gap-3 mt-1">
          <h2 className="h5 fw-bold text-navy mb-0">Detailed Company &amp; Branch Overview</h2>
          <div className="row g-3">
            <div className="col-12 col-lg-6">
              <Card title={`Company Details — ${selectedCompany.name}`} className="h-100">
                <div className="row g-2 small">
                  <div className="col-sm-6">
                    <div className="mb-1"><strong>Name:</strong> {selectedCompany.name}</div>
                    <div className="mb-1"><strong>Owner:</strong> {selectedCompany.ownerName || "N/A"}</div>
                    <div className="mb-1"><strong>GST:</strong> {selectedCompany.gstNumber || "N/A"}</div>
                  </div>
                  <div className="col-sm-6">
                    <div className="mb-1"><strong>Email:</strong> {selectedCompany.email || "N/A"}</div>
                    <div className="mb-1"><strong>Phone:</strong> {selectedCompany.phone || "N/A"}</div>
                    <div className="mb-1"><strong>Address:</strong> {selectedCompany.address || "N/A"}</div>
                  </div>
                </div>
              </Card>
            </div>

            <div className="col-12 col-lg-6">
              <Card
                title={selectedBranch ? `Branch Details — ${selectedBranch.name}` : "Branch Details"}
                className="h-100"
              >
                {selectedBranch ? (
                  <div className="row g-2 small">
                    <div className="col-sm-6">
                      <div className="mb-1"><strong>Name:</strong> {selectedBranch.name}</div>
                      <div className="mb-1"><strong>Manager:</strong> {selectedBranch.managerName || "N/A"}</div>
                      <div className="mb-1"><strong>Location:</strong> {selectedBranch.location || "N/A"}</div>
                    </div>
                    <div className="col-sm-6">
                      <div className="mb-1"><strong>Categories:</strong> {activeCategories.length}</div>
                      <div className="mb-1"><strong>Clients:</strong> {companyClients.length}</div>
                      <div className="mb-1">
                        <strong>Status:</strong>{" "}
                        <Badge variant="active">{selectedBranch.isDefault ? "Default" : "Active"}</Badge>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="small text-muted">Select a branch above to view branch details.</div>
                )}
              </Card>
            </div>
          </div>

          <div className="row g-3">
            <div className="col-12 col-md-4">
              <Card title="Clients" className="h-100">
                <div className="d-flex align-items-center justify-content-between">
                  <div>
                    <div className="h4 fw-bold text-navy mb-0">{companyClients.length}</div>
                    <div className="small text-muted">Registered in {selectedCompany.name}</div>
                  </div>
                  <Link
                    to={`/companies/${selectedCompany._id}/clients`}
                    className="btn btn-outline-primary btn-sm d-inline-flex align-items-center gap-1"
                  >
                    <Users size={15} />
                    <span>Manage Clients</span>
                  </Link>
                </div>
              </Card>
            </div>

            <div className="col-12 col-md-4">
              <Card title="Invoices" className="h-100">
                {selectedBranch ? (
                  <div className="d-flex flex-wrap gap-2">
                    <Link
                      to={`/companies/${selectedCompany._id}/branches/${selectedBranch._id}/invoices`}
                      className="btn btn-outline-secondary btn-sm d-inline-flex align-items-center gap-1"
                    >
                      <FileText size={15} />
                      <span>View Invoices</span>
                    </Link>
                    <Link
                      to={`/companies/${selectedCompany._id}/branches/${selectedBranch._id}/invoices/new`}
                      className="btn btn-accent btn-sm d-inline-flex align-items-center gap-1"
                    >
                      <PlusCircle size={15} />
                      <span>Create Invoice</span>
                    </Link>
                  </div>
                ) : (
                  <div className="small text-muted">Select a branch to manage invoices</div>
                )}
              </Card>
            </div>

            <div className="col-12 col-md-4">
              <Card title="Branch Performance" className="h-100">
                {selectedBranch ? (
                  <div className="d-flex align-items-center justify-content-between">
                    <div>
                      <div className="h4 fw-bold text-navy mb-0">
                        {reportData
                          ? `₹${(reportData.summary?.totalRevenue || 0).toLocaleString("en-IN")}`
                          : "—"}
                      </div>
                      <div className="small text-muted">{selectedBranch.name} revenue</div>
                    </div>
                    <Link
                      to={`/companies/${selectedCompany._id}/branches/${selectedBranch._id}/report`}
                      className="btn btn-outline-primary btn-sm d-inline-flex align-items-center gap-1"
                    >
                      <BarChart3 size={15} />
                      <span>View Report</span>
                    </Link>
                  </div>
                ) : (
                  <div className="small text-muted">Select a branch to view performance</div>
                )}
              </Card>
            </div>
          </div>
        </div>
      )}

      {/* Company Modal */}
      <Modal
        show={isCompanyModalOpen}
        onClose={() => setIsCompanyModalOpen(false)}
        title={isEditing ? "Edit Company" : "Add Company"}
        footer={
          <>
            <Button variant="secondary" onClick={() => setIsCompanyModalOpen(false)} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button type="submit" form="company-form" variant="primary" loading={isSubmitting}>
              {isEditing ? "Update Company" : "Create Company"}
            </Button>
          </>
        }
      >
        <form id="company-form" onSubmit={handleCompanySubmit} noValidate>
          <FormInput
            label="Company Name"
            name="name"
            value={formData.name}
            onChange={handleInputChange}
            error={formErrors.name}
            required
          />
          <FormInput
            label="GST Number"
            name="gstNumber"
            value={formData.gstNumber}
            onChange={handleInputChange}
          />
          <FormInput
            label="Owner Name"
            name="ownerName"
            value={formData.ownerName}
            onChange={handleInputChange}
          />
          <div className="row g-2">
            <div className="col-sm-6">
              <FormInput
                label="Phone"
                name="phone"
                type="tel"
                value={formData.phone}
                onChange={handleInputChange}
              />
            </div>
            <div className="col-sm-6">
              <FormInput
                label="Email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleInputChange}
              />
            </div>
          </div>
          <FormInput
            label="Address"
            name="address"
            as="textarea"
            rows={2}
            value={formData.address}
            onChange={handleInputChange}
          />
          <div className="mb-2">
            <label className="form-label fw-medium small text-dark">Background Photo</label>
            <input
              type="file"
              className="form-control"
              accept="image/*"
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, backgroundPhoto: e.target.files[0] }))
              }
            />
          </div>
        </form>
      </Modal>

      {/* Branch Modal */}
      <Modal
        show={isBranchModalOpen}
        onClose={() => setIsBranchModalOpen(false)}
        title={isEditing ? "Edit Branch" : "Add Branch"}
        footer={
          <>
            <Button variant="secondary" onClick={() => setIsBranchModalOpen(false)} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button type="submit" form="branch-form" variant="primary" loading={isSubmitting}>
              {isEditing ? "Update Branch" : "Create Branch"}
            </Button>
          </>
        }
      >
        <form id="branch-form" onSubmit={handleBranchSubmit} noValidate>
          <FormInput
            label="Branch Name"
            name="name"
            value={branchFormData.name}
            onChange={handleBranchInputChange}
            error={formErrors.name}
            required
          />
          <FormInput
            label="Location"
            name="location"
            value={branchFormData.location}
            onChange={handleBranchInputChange}
          />
          <FormInput
            label="Manager Name"
            name="managerName"
            value={branchFormData.managerName}
            onChange={handleBranchInputChange}
          />
          <div className="form-check form-switch">
            <input
              type="checkbox"
              id="branch-default-switch"
              className="form-check-input"
              name="isDefault"
              checked={branchFormData.isDefault}
              onChange={handleBranchInputChange}
            />
            <label htmlFor="branch-default-switch" className="form-check-label">
              Set as Default Branch
            </label>
          </div>
        </form>
      </Modal>

      {/* Category Modal */}
      <Modal
        show={isCategoryModalOpen}
        onClose={() => setIsCategoryModalOpen(false)}
        title={isEditing ? "Edit Category" : "Add Category"}
        footer={
          <>
            <Button variant="secondary" onClick={() => setIsCategoryModalOpen(false)} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button type="submit" form="category-form" variant="primary" loading={isSubmitting}>
              {isEditing ? "Update Category" : "Create Category"}
            </Button>
          </>
        }
      >
        <form id="category-form" onSubmit={handleCategorySubmit} noValidate>
          <FormInput
            label="Category Name"
            name="name"
            value={categoryFormData.name}
            onChange={handleCategoryInputChange}
            error={formErrors.name}
            required
          />
          <FormInput
            label="Description"
            name="description"
            as="textarea"
            rows={3}
            value={categoryFormData.description}
            onChange={handleCategoryInputChange}
          />
        </form>
      </Modal>

      {/* Product (Subcategory) Modal */}
      <Modal
        show={isSubcategoryModalOpen}
        onClose={() => setIsSubcategoryModalOpen(false)}
        title={isEditing ? "Edit Product" : "Add Product"}
        footer={
          <>
            <Button variant="secondary" onClick={() => setIsSubcategoryModalOpen(false)} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button type="submit" form="product-form" variant="primary" loading={isSubmitting}>
              {isEditing ? "Update Product" : "Create Product"}
            </Button>
          </>
        }
      >
        <form id="product-form" onSubmit={handleSubcategorySubmit} noValidate>
          <FormInput
            label="Product Name"
            name="name"
            value={subcategoryFormData.name}
            onChange={handleSubcategoryInputChange}
            error={formErrors.name}
            required
          />
          <FormInput
            label="Description"
            name="description"
            as="textarea"
            rows={2}
            value={subcategoryFormData.description}
            onChange={handleSubcategoryInputChange}
          />
          <FormInput
            label="Price (₹)"
            name="price"
            type="number"
            min="0"
            step="0.01"
            value={subcategoryFormData.price}
            onChange={handleSubcategoryInputChange}
          />
          <div className="row g-2">
            <div className="col-6">
              <FormInput
                label="Discount (%)"
                name="discount"
                type="number"
                min="0"
                max="100"
                step="1"
                value={subcategoryFormData.discount}
                onChange={handleSubcategoryInputChange}
              />
            </div>
            <div className="col-6">
              <FormInput
                label="GST (%)"
                name="gst"
                type="number"
                min="0"
                max="100"
                step="1"
                value={subcategoryFormData.gst}
                onChange={handleSubcategoryInputChange}
              />
            </div>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        show={confirmState.show}
        onClose={closeConfirm}
        onConfirm={confirmState.onConfirm}
        title={confirmState.title}
        message={confirmState.message}
        loading={isSubmitting}
      />
    </div>
  );
};

export default Companies;
