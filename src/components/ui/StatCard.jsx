import React from 'react';

const TONE_STYLES = {
  blue: { bg: '#eff6ff', color: '#2563eb' },
  green: { bg: '#f0fdf4', color: '#16a34a' },
  amber: { bg: '#fffbeb', color: '#d97706' },
  red: { bg: '#fef2f2', color: '#dc2626' },
  cyan: { bg: '#f0f9ff', color: '#0284c7' },
};

const StatCard = ({
  title,
  value,
  subtitle,
  icon,
  tone = 'blue',
  className = '',
}) => {
  const palette = TONE_STYLES[tone] || TONE_STYLES.blue;

  return (
    <div
      className={`ui-card p-3 h-100 d-flex align-items-center justify-content-between gap-2 ${className}`.trim()}
    >
      <div className="min-w-0">
        <div className="small text-muted text-truncate">{title}</div>
        <div className="h4 fw-bold text-navy mb-0 mt-1 text-truncate">{value}</div>
        {subtitle && (
          <div className="text-muted text-truncate mt-1" style={{ fontSize: '0.75rem' }}>
            {subtitle}
          </div>
        )}
      </div>
      {icon && (
        <div
          className="rounded-3 d-flex align-items-center justify-content-center flex-shrink-0"
          style={{ width: 42, height: 42, backgroundColor: palette.bg, color: palette.color }}
        >
          {icon}
        </div>
      )}
    </div>
  );
};

export default StatCard;
