import React from 'react';
import Dropdown from 'react-bootstrap/Dropdown';
import { MoreVertical } from 'lucide-react';

const ActionMenu = ({ items = [], ariaLabel = 'Actions' }) => {
  if (!items.length) return null;

  return (
    <Dropdown align="end" onClick={(e) => e.stopPropagation()}>
      <Dropdown.Toggle
        variant="link"
        className="ui-action-toggle touch-target text-secondary p-1 border-0 text-decoration-none"
        aria-label={ariaLabel}
      >
        <MoreVertical size={18} />
      </Dropdown.Toggle>

      <Dropdown.Menu className="shadow-sm border">
        {items.map((item, idx) => (
          <Dropdown.Item
            key={idx}
            onClick={(e) => {
              e.stopPropagation();
              item.onClick?.(e);
            }}
            className={`d-flex align-items-center gap-2 py-2 ${
              item.danger ? 'text-danger' : ''
            }`.trim()}
            disabled={item.disabled}
          >
            {item.icon}
            <span>{item.label}</span>
          </Dropdown.Item>
        ))}
      </Dropdown.Menu>
    </Dropdown>
  );
};

export default ActionMenu;
