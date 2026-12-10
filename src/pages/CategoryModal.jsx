import React, { useState, useEffect } from 'react';
import { Modal, Button, FormInput } from '../components/ui';

const CategoryModal = ({ isOpen, onClose, onSubmit, category, isLoading }) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
  });
  const [error, setError] = useState('');

  useEffect(() => {
    if (category) {
      setFormData({
        name: category.name || '',
        description: category.description || '',
      });
    } else {
      setFormData({ name: '', description: '' });
    }
    setError('');
  }, [category, isOpen]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (name === 'name' && error) setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      setError('Category name is required');
      return;
    }
    onSubmit(formData);
  };

  return (
    <Modal
      show={isOpen}
      onClose={onClose}
      title={category ? 'Edit Category' : 'Add Category'}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button type="submit" form="category-modal-form" variant="primary" loading={isLoading}>
            {category ? 'Update Category' : 'Create Category'}
          </Button>
        </>
      }
    >
      <form id="category-modal-form" onSubmit={handleSubmit} noValidate>
        <FormInput
          label="Category Name"
          name="name"
          value={formData.name}
          onChange={handleChange}
          placeholder="e.g. Dairy Products"
          error={error}
          required
        />
        <FormInput
          label="Description"
          name="description"
          as="textarea"
          rows={3}
          value={formData.description}
          onChange={handleChange}
          placeholder="Optional category description"
        />
      </form>
    </Modal>
  );
};

export default CategoryModal;
