import React from 'react';
import { useApp } from '../../context/AppContext';

export const AuditLogView: React.FC = () => {
  const { auditLog, auditFilter, setAuditFilter, clearAuditFilters, openDrawer } = useApp();

  const { action, search } = auditFilter;

  const filtered = auditLog.filter((a) => {
    if (action && a.action !== action) return false;
    if (
      search &&
      !`${a.sku} ${a.actor}`.toLowerCase().includes(search.toLowerCase())
    )
      return false;
    return true;
  });

  const fmtDateTime = (iso: string) => {
    if (!iso) return '-';
    return new Date(iso).toLocaleString('en-NZ', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusBadgeClass = (s: string) => {
    switch (s) {
      case 'Accepted': return 'badge-accepted';
      case 'Modified': return 'badge-modified';
      case 'Rejected': return 'badge-rejected';
      case 'Pending': return 'badge-pending';
      default: return 'badge-closed';
    }
  };

  return (
    <div>
      <div className="filter-bar">
        <div className="filter-group">
          <div className="filter-label">Action</div>
          <select
            className="filter-select"
            value={action}
            onChange={(e) => setAuditFilter('action', e.target.value)}
          >
            <option value="">All</option>
            {['Accepted', 'Modified', 'Rejected', 'Closed'].map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
        <div className="filter-group">
          <div className="filter-label">Search</div>
          <input
            type="text"
            className="filter-input search-input"
            placeholder="SKU or reviewer..."
            value={search}
            onChange={(e) => setAuditFilter('search', e.target.value)}
          />
        </div>
        <button className="btn" onClick={clearAuditFilters}>
          Clear filters
        </button>
      </div>

      <div className="panel">
        <div className="panel-title">
          <span>Reviewer Decision History</span>
          <span className="subtle">
            Immutable log &mdash; full traceability for compliance evidence
          </span>
        </div>
        <div className="table-wrap">
          <table className="dtable">
            <thead>
              <tr>
                <th>Timestamp</th>
                <th>SKU</th>
                <th>Actor</th>
                <th>Previous Status</th>
                <th>New Status</th>
                <th>Comment</th>
              </tr>
            </thead>
            <tbody>
              {filtered.slice(0, 200).map((a) => (
                <tr key={a.id}>
                  <td className="subtle">{fmtDateTime(a.timestamp)}</td>
                  <td className="mono action-link" onClick={() => openDrawer(a.exception_id)}>
                    {a.sku}
                  </td>
                  <td>{a.actor}</td>
                  <td>
                    <span className={`badge ${getStatusBadgeClass(a.previous_status)}`}>
                      {a.previous_status}
                    </span>
                  </td>
                  <td>
                    <span className={`badge ${getStatusBadgeClass(a.action)}`}>
                      {a.action}
                    </span>
                  </td>
                  <td className="subtle">{a.comment || <i>&mdash;</i>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="table-footer">
          Showing {Math.min(200, filtered.length)} of {filtered.length} audit entries
        </div>
      </div>
    </div>
  );
};
