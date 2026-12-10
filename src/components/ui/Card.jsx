import React from 'react';

const Card = ({
  children,
  title,
  subtitle,
  actions,
  className = '',
  bodyClassName = '',
  selectable = false,
  selected = false,
  onClick,
}) => {
  return (
    <div
      className={`ui-card ${selectable ? 'ui-card-selectable' : ''} ${
        selected ? 'ui-card-selected' : ''
      } ${className}`.trim()}
      onClick={onClick}
    >
      {(title || actions) && (
        <div className="d-flex justify-content-between align-items-center gap-2 px-3 py-3 border-bottom">
          <div className="min-w-0">
            {title && <h2 className="h6 fw-bold mb-0 text-navy text-truncate">{title}</h2>}
            {subtitle && <small className="text-muted d-block text-truncate">{subtitle}</small>}
          </div>
          {actions && <div className="d-flex align-items-center gap-2 flex-shrink-0">{actions}</div>}
        </div>
      )}
      <div className={`p-3 ${bodyClassName}`.trim()}>{children}</div>
    </div>
  );
};

export default Card;
