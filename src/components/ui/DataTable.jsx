import React from 'react';
import EmptyState from './EmptyState';

const DataTable = ({
  columns = [],
  data = [],
  keyField = '_id',
  loading = false,
  emptyTitle = 'No records found',
  emptyDescription = '',
  emptyAction = null,
  renderMobileCard,
}) => {
  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p className="text-muted small mt-2 mb-0">Loading records...</p>
      </div>
    );
  }

  if (!data.length) {
    return (
      <EmptyState
        title={emptyTitle}
        description={emptyDescription}
        action={emptyAction}
      />
    );
  }

  return (
    <>
      {/* Desktop Table */}
      <div className="table-responsive d-none d-md-block">
        <table className="table table-hover mb-0">
          <thead>
            <tr>
              {columns.map((col) => (
                <th key={col.key} className={col.headerClassName || ''}>
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((row, idx) => (
              <tr key={row[keyField] || idx}>
                {columns.map((col) => (
                  <td key={col.key} className={col.cellClassName || ''}>
                    {col.render ? col.render(row, idx) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Card List */}
      <div className="d-md-none d-flex flex-column gap-2 p-2">
        {data.map((row, idx) =>
          renderMobileCard ? (
            <React.Fragment key={row[keyField] || idx}>
              {renderMobileCard(row, idx)}
            </React.Fragment>
          ) : (
            <div key={row[keyField] || idx} className="ui-card p-3">
              {columns.map((col) => (
                <div key={col.key} className="d-flex justify-content-between gap-2 py-1 small">
                  <span className="text-muted">{col.header}</span>
                  <span className="fw-medium text-end">
                    {col.render ? col.render(row, idx) : row[col.key]}
                  </span>
                </div>
              ))}
            </div>
          )
        )}
      </div>
    </>
  );
};

export default DataTable;
