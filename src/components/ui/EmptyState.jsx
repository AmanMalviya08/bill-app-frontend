import React from 'react';
import { Inbox } from 'lucide-react';

const EmptyState = ({
  icon = <Inbox size={36} className="text-muted" />,
  title = 'No items found',
  description = '',
  action = null,
  className = '',
}) => {
  return (
    <div className={`text-center py-5 px-3 ${className}`.trim()}>
      <div className="mb-3 d-inline-flex align-items-center justify-content-center rounded-circle bg-light p-3">
        {icon}
      </div>
      <h6 className="fw-semibold text-dark mb-1">{title}</h6>
      {description && <p className="text-muted small mb-3">{description}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
};

export default EmptyState;
