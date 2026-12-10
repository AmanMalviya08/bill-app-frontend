import React from 'react';

const STATUS_STYLES = {
  paid: { bg: '#dcfce7', color: '#15803d', label: 'Paid' },
  pending: { bg: '#fef3c7', color: '#b45309', label: 'Pending' },
  overdue: { bg: '#fee2e2', color: '#b91c1c', label: 'Overdue' },
  partially_paid: { bg: '#dbeafe', color: '#1d4ed8', label: 'Partially Paid' },
  regular: { bg: '#dbeafe', color: '#1d4ed8', label: 'Regular' },
  'one-time': { bg: '#f1f5f9', color: '#475569', label: 'One-Time' },
  active: { bg: '#dcfce7', color: '#15803d', label: 'Active' },
  neutral: { bg: '#f1f5f9', color: '#475569', label: 'Neutral' },
};

const Badge = ({ variant = 'neutral', children, className = '' }) => {
  const key = String(variant).toLowerCase();
  const style = STATUS_STYLES[key] || STATUS_STYLES.neutral;

  return (
    <span
      className={`badge rounded-pill fw-semibold px-2 py-1 ${className}`.trim()}
      style={{
        backgroundColor: style.bg,
        color: style.color,
        fontSize: '0.75rem',
      }}
    >
      {children || style.label}
    </span>
  );
};

export default Badge;
