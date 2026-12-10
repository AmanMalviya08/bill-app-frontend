import React from 'react';

const FormInput = ({
  label,
  name,
  type = 'text',
  value,
  onChange,
  placeholder = '',
  required = false,
  error = '',
  helperText = '',
  as = 'input',
  rows = 3,
  options = [],
  disabled = false,
  className = '',
  ...props
}) => {
  const inputId = props.id || `field-${name}`;
  const invalidClass = error ? 'is-invalid' : '';

  return (
    <div className={`mb-3 ${className}`.trim()}>
      {label && (
        <label htmlFor={inputId} className="form-label fw-medium small text-dark">
          {label}
          {required && <span className="text-danger ms-1">*</span>}
        </label>
      )}

      {as === 'textarea' ? (
        <textarea
          id={inputId}
          name={name}
          rows={rows}
          className={`form-control ${invalidClass}`.trim()}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          disabled={disabled}
          {...props}
        />
      ) : as === 'select' ? (
        <select
          id={inputId}
          name={name}
          className={`form-select ${invalidClass}`.trim()}
          value={value}
          onChange={onChange}
          required={required}
          disabled={disabled}
          {...props}
        >
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      ) : (
        <input
          id={inputId}
          name={name}
          type={type}
          className={`form-control ${invalidClass}`.trim()}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          disabled={disabled}
          {...props}
        />
      )}

      {error && <div className="invalid-feedback d-block">{error}</div>}
      {!error && helperText && <div className="form-text">{helperText}</div>}
    </div>
  );
};

export default FormInput;
