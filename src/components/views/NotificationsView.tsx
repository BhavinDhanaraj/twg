import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { EmptyState } from '../common/EmptyState';
import { RefreshCw, Eye, CheckSquare, Square, Send } from 'lucide-react';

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
  const [selectedNotifIds, setSelectedNotifIds] = useState<string[]>([]);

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

  const toggleSelectAll = () => {
    if (selectedNotifIds.length === display.length) {
      setSelectedNotifIds([]);
    } else {
      setSelectedNotifIds(display.map((n) => n.id));
    }
  };

  const toggleSelectNotif = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedNotifIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleBatchResend = () => {
    selectedNotifIds.forEach((id) => {
      resendNotification(id);
    });
    setSelectedNotifIds([]);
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
          <div className="kpi-value" style={{ color: '#2A6FDB' }}>
            {counts.delivered.toLocaleString()}
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Acknowledged</div>
          <div className="kpi-value" style={{ color: '#2A9D8F' }}>
            {counts.acknowledged.toLocaleString()}
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Not Acknowledged</div>
          <div className="kpi-value" style={{ color: '#E63946' }}>
            {counts.notack.toLocaleString()}
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Escalated</div>
          <div className="kpi-value" style={{ color: '#E63946' }}>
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
            <option value="">All Statuses</option>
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
            <option value="">All Channels</option>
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
          {activeFilterCount > 0 ? `Clear (${activeFilterCount})` : 'Clear filters'}
        </button>
      </div>

      {selectedNotifIds.length > 0 && (
        <div className="batch-toolbar">
          <div className="batch-info">
            <strong>{selectedNotifIds.length}</strong> notifications selected
          </div>
          <div className="batch-actions">
            <button className="btn btn-primary btn-sm" onClick={handleBatchResend}>
              <RefreshCw size={14} /> Batch Resend
            </button>
            <button className="btn btn-sm" onClick={() => setSelectedNotifIds([])}>
              Cancel
            </button>
          </div>
        </div>
      )}

      <div className="panel">
        <div className="panel-title">
          <span>Notification Audit Log</span>
          <span className="subtle">Graph API Dispatch &middot; Sticky Headers</span>
        </div>

        {display.length > 0 ? (
          <div className="table-wrap">
            <table className="dtable">
              <thead>
                <tr>
                  <th className="chk-col">
                    <button className="btn btn-icon btn-sm" onClick={toggleSelectAll}>
                      {selectedNotifIds.length === display.length && display.length > 0 ? (
                        <CheckSquare size={16} color="#2A6FDB" />
                      ) : (
                        <Square size={16} />
                      )}
                    </button>
                  </th>
                  <th>SKU</th>
                  <th>Recipient</th>
                  <th>Channel</th>
                  <th>Sent Time</th>
                  <th>Ack Status</th>
                  <th>Ack Time</th>
                  <th>Resends</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {display.map((n) => {
                  const isSelected = selectedNotifIds.includes(n.id);
                  return (
                    <tr key={n.id} className={isSelected ? 'selected-row' : ''}>
                      <td className="chk-col">
                        <span onClick={(e) => toggleSelectNotif(n.id, e)} style={{ cursor: 'pointer' }}>
                          {isSelected ? <CheckSquare size={15} color="#2A6FDB" /> : <Square size={15} color="#94A3B8" />}
                        </span>
                      </td>
                      <td className="mono action-link" onClick={() => openDrawer(n.exception_id)}>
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
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: '4px' }}>
                          <button
                            className="btn btn-icon btn-sm tooltip-wrap"
                            data-tooltip="View SKU Details"
                            onClick={() => openDrawer(n.exception_id)}
                          >
                            <Eye size={15} />
                          </button>
                          {n.ack_status !== 'Acknowledged' && (
                            <button
                              className="btn btn-icon btn-sm tooltip-wrap"
                              data-tooltip="Resend Notification"
                              onClick={() => resendNotification(n.id)}
                            >
                              <RefreshCw size={15} color="#2A6FDB" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState title="No notifications found" message="No notification records match the current filter selection." />
        )}

        <div className="table-footer">
          Showing {display.length} of {filtered.length} notifications
        </div>
      </div>
    </div>
  );
};
