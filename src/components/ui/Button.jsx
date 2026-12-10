import React from 'react';
import { Spinner } from 'react-bootstrap';

const VARIANT_CLASSES = {
  primary: 'btn-navy',
  accent: 'btn-accent',
  secondary: 'btn-outline-secondary',
  danger: 'btn-danger',
  'outline-danger': 'btn-outline-danger',
  'outline-primary': 'btn-outline-primary',
  ghost: 'btn-link text-decoration-none text-secondary',
};

const SIZE_CLASSES = {
  sm: 'btn-sm',
  md: '',
  lg: 'btn-lg',
};

const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  type = 'button',
  loading = false,
  disabled = false,
  icon = null,
  className = '',
  onClick,
  ...props
}) => {
  const variantClass = VARIANT_CLASSES[variant] || 'btn-navy';
  const sizeClass = SIZE_CLASSES[size] || '';

  return (
    <button
      type={type}
      className={`btn ${variantClass} ${sizeClass} d-inline-flex align-items-center justify-content-center gap-2 ${className}`.trim()}
      disabled={disabled || loading}
      onClick={onClick}
      {...props}
    >
      {loading ? (
        <Spinner animation="border" size="sm" role="status" aria-hidden="true" />
      ) : (
        icon
      )}
      {children && <span>{children}</span>}
    </button>
  );
};

export default Button;
