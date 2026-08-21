import React from 'react';
import { useApp } from '../../context/AppContext';

export const NotificationsView: React.FC = () => {
  const {
    notifications,
    notifFilter,
    setNotifFilter,
    clearNotifFilters,
    resendNotification,
    openDrawer
  } = useApp();

  const { ack, channel, search } = notifFilter;

  const filtered = notifications
    .filter((n) => {
      if (ack && n.ack_status !== ack) return false;
      if (channel && n.channel !== channel) return false;
      if (
        search &&
        !`${n.sku} ${n.recipient}`.toLowerCase().includes(search.toLowerCase())
      )
        return false;
      return true;
    })
    .sort((a, b) => new Date(b.sent_time).getTime() - new Date(a.sent_time).getTime());

  const counts = {
    sent: notifications.length,
    delivered: notifications.filter((n) => n.ack_status === 'Delivered').length,
    acknowledged: notifications.filter((n) => n.ack_status === 'Acknowledged').length,
    notack: notifications.filter((n) => n.ack_status === 'Not Acknowledged').length,
    escalated: notifications.filter((n) => n.escalated).length
  };

  const display = filtered.slice(0, 150);
  const activeFilterCount = [ack, channel, search].filter(Boolean).length;

  const fmtDateTime = (iso: string | null) => {
    if (!iso) return '-';
    return new Date(iso).toLocaleString('en-NZ', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getAckBadgeClass = (a: string) => {
    switch (a) {
      case 'Acknowledged': return 'badge-acknowledged';
      case 'Delivered': return 'badge-delivered';
      default: return 'badge-notacknowledged';
    }
  };

  return (
    <div>
      <div className="kpi-row">
        <div className="kpi-card">
          <div className="kpi-label">Total Sent</div>
          <div className="kpi-value">{counts.sent.toLocaleString()}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Delivered (awaiting ack)</div>
          <div className="kpi-value" style={{ color: '#1B54C4' }}>
            {counts.delivered.toLocaleString()}
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Acknowledged</div>
          <div className="kpi-value" style={{ color: '#1E7A3D' }}>
            {counts.acknowledged.toLocaleString()}
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Not Acknowledged</div>
          <div className="kpi-value" style={{ color: '#B3212C' }}>
            {counts.notack.toLocaleString()}
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Escalated</div>
          <div className="kpi-value" style={{ color: '#B3212C' }}>
            {counts.escalated.toLocaleString()}
          </div>
        </div>
      </div>

      <div className="filter-bar">
        <div className="filter-group">
          <div className="filter-label">Ack Status</div>
          <select
            className="filter-select"
            value={ack}
            onChange={(e) => setNotifFilter('ack', e.target.value)}
          >
            <option value="">All</option>
            <option value="Acknowledged">Acknowledged</option>
            <option value="Delivered">Delivered</option>
            <option value="Not Acknowledged">Not Acknowledged</option>
          </select>
        </div>
        <div className="filter-group">
          <div className="filter-label">Channel</div>
          <select
            className="filter-select"
            value={channel}
            onChange={(e) => setNotifFilter('channel', e.target.value)}
          >
            <option value="">All</option>
            <option value="Teams">Teams</option>
            <option value="Email">Email</option>
          </select>
        </div>
        <div className="filter-group">
          <div className="filter-label">Search</div>
          <input
            type="text"
            className="filter-input search-input"
            placeholder="SKU or recipient..."
            value={search}
            onChange={(e) => setNotifFilter('search', e.target.value)}
          />
        </div>
        <button
          className={`btn ${activeFilterCount > 0 ? 'btn-danger' : ''} btn-sm`}
          onClick={clearNotifFilters}
        >
          {activeFilterCount > 0 ? `Clear filters (${activeFilterCount})` : 'Clear filters'}
        </button>
      </div>

      <div className="panel">
        <div className="panel-title">
          <span>Notification Log</span>
        </div>
        <div className="table-wrap">
          <table className="dtable">
            <thead>
              <tr>
                <th>SKU</th>
                <th>Recipient</th>
                <th>Channel</th>
                <th>Sent</th>
                <th>Ack Status</th>
                <th>Acknowledged</th>
                <th>Resends</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {display.length > 0 ? (
                display.map((n) => (
                  <tr key={n.id}>
                    <td
                      className="mono action-link"
                      onClick={() => openDrawer(n.exception_id)}
                    >
                      {n.sku}
                    </td>
                    <td>{n.recipient}</td>
                    <td>
                      <span className={`chip chip-${n.channel.toLowerCase()}`}>
                        {n.channel}
                      </span>
                    </td>
                    <td className="subtle">{fmtDateTime(n.sent_time)}</td>
                    <td>
                      <span className={`badge ${getAckBadgeClass(n.ack_status)}`}>
                        {n.ack_status}
                      </span>
                      {n.escalated && (
                        <span className="badge badge-escalated" style={{ marginLeft: '6px' }}>
                          Escalated
                        </span>
                      )}
                    </td>
                    <td className="subtle">{n.ack_time ? fmtDateTime(n.ack_time) : '-'}</td>
                    <td className="subtle">{n.resend_count}</td>
                    <td>
                      {n.ack_status !== 'Acknowledged' && (
                        <span
                          className="action-link"
                          onClick={() => resendNotification(n.id)}
                        >
                          Resend &#8635;
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={8}>
                    <div className="empty-state">No notifications match the current filters.</div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="table-footer">
          Showing {display.length} of {filtered.length} notifications
        </div>
      </div>
    </div>
  );
};
