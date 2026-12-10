import React, { useState, useEffect } from 'react';
import { Modal, Button, FormInput } from '../components/ui';

const SubcategoryModal = ({
  isOpen,
  onClose,
  onSubmit,
  subcategory,
  isLoading,
}) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    discount: '',
    gst: '',
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (subcategory) {
      setFormData({
        name: subcategory.name || '',
        description: subcategory.description || '',
        price: subcategory.price ?? '',
        discount: subcategory.discount ?? '',
        gst: subcategory.gst ?? '',
      });
    } else {
      setFormData({
        name: '',
        description: '',
        price: '',
        discount: '',
        gst: '',
      });
    }
    setErrors({});
  }, [subcategory, isOpen]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!formData.name.trim()) nextErrors.name = 'Product name is required';
    if (formData.price === '' || parseFloat(formData.price) < 0) {
      nextErrors.price = 'Valid price is required';
    }
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      return;
    }

    onSubmit({
      ...formData,
      price: parseFloat(formData.price) || 0,
      discount: parseFloat(formData.discount) || 0,
      gst: parseFloat(formData.gst) || 0,
    });
  };

  return (
    <Modal
      show={isOpen}
      onClose={onClose}
      title={subcategory ? 'Edit Product' : 'Add Product'}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button type="submit" form="subcategory-modal-form" variant="primary" loading={isLoading}>
            {subcategory ? 'Update Product' : 'Create Product'}
          </Button>
        </>
      }
    >
      <form id="subcategory-modal-form" onSubmit={handleSubmit} noValidate>
        <FormInput
          label="Product Name"
          name="name"
          value={formData.name}
          onChange={handleChange}
          placeholder="e.g. Paneer Fresh 500g"
          error={errors.name}
          required
        />
        <FormInput
          label="Description"
          name="description"
          as="textarea"
          rows={2}
          value={formData.description}
          onChange={handleChange}
          placeholder="Optional product description"
        />
        <FormInput
          label="Price (₹)"
          name="price"
          type="number"
          min="0"
          step="0.01"
          value={formData.price}
          onChange={handleChange}
          error={errors.price}
          required
        />
        <div className="row g-2">
          <div className="col-6">
            <FormInput
              label="Discount (%)"
              name="discount"
              type="number"
              min="0"
              max="100"
              step="0.01"
              value={formData.discount}
              onChange={handleChange}
            />
          </div>
          <div className="col-6">
            <FormInput
              label="GST (%)"
              name="gst"
              type="number"
              min="0"
              max="100"
              step="0.01"
              value={formData.gst}
              onChange={handleChange}
            />
          </div>
        </div>
      </form>
    </Modal>
  );
};

export default SubcategoryModal;
