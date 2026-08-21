import React from 'react';
import { useApp } from '../../context/AppContext';
import { AgeBand } from '../../types';

export const ExceptionQueueView: React.FC = () => {
  const {
    exceptions,
    notifications,
    queueFilter,
    setQueueFilter,
    clearQueueFilters,
    openDrawer,
    sendNotification
  } = useApp();

  const BAND_ORDER: AgeBand[] = ['Terminal', 'Aged', 'Watch', 'Healthy'];
  const BAND_COLOR: Record<AgeBand, string> = {
    Terminal: '#FF9F1C',
    Aged: '#E63946',
    Watch: '#D9A400',
    Healthy: '#2E9E5B',
    'Data Issue': '#8A8886'
  };

  const { om, band, status, search } = queueFilter;
  const valid = exceptions.filter((e) => !e.dq_issue);

  const operatingModels = Array.from(new Set(valid.map((e) => e.operating_model))).sort();

  const filtered = valid
    .filter((e) => {
      if (om && e.operating_model !== om) return false;
      if (band && e.age_band !== band) return false;
      if (status && e.review_status !== status) return false;
      if (
        search &&
        !`${e.sku} ${e.desc} ${e.category}`.toLowerCase().includes(search.toLowerCase())
      )
        return false;
      return true;
    })
    .sort((a, b) => a.priority_rank - b.priority_rank);

  const byBand: Record<string, number> = {};
  BAND_ORDER.forEach((b) => {
    byBand[b] = filtered.filter((e) => e.age_band === b).length;
  });

  const pendingCount = filtered.filter((e) => e.review_status === 'Pending').length;
  const notNotified = filtered.filter(
    (e) =>
      e.review_status === 'Pending' &&
      !notifications.some((n) => n.exception_id === e.id)
  ).length;

  const atRiskValue = filtered
    .filter((e) => e.age_band === 'Aged' || e.age_band === 'Terminal')
    .reduce((s, e) => s + e.inv_value, 0);

  const display = filtered.slice(0, 120);
  const activeFilterCount = [om, band, status, search].filter(Boolean).length;

  const latestNotif = (excId: string) => {
    const list = notifications.filter((n) => n.exception_id === excId);
    return list.length
      ? list.sort(
          (a, b) => new Date(b.sent_time).getTime() - new Date(a.sent_time).getTime()
        )[0]
      : null;
  };

  const fmtMoney = (v: number) => {
    if (v >= 1000000) return '$' + (v / 1000000).toFixed(2) + 'M';
    if (v >= 1000) return '$' + (v / 1000).toFixed(1) + 'K';
    return '$' + Math.round(v).toLocaleString();
  };

  const fmtNum = (v: number) => Number(v).toLocaleString();

  const getBandBadgeClass = (b: string) => {
    switch (b) {
      case 'Terminal': return 'badge-terminal';
      case 'Aged': return 'badge-aged';
      case 'Watch': return 'badge-watch';
      case 'Healthy': return 'badge-healthy';
      default: return 'badge-dataissue';
    }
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

  const getAckBadgeClass = (a: string) => {
    switch (a) {
      case 'Acknowledged': return 'badge-acknowledged';
      case 'Delivered': return 'badge-delivered';
      default: return 'badge-notacknowledged';
    }
  };

  return (
    <div>
      <div className="filter-bar">
        <div className="filter-group">
          <div className="filter-label">Operating Model</div>
          <select
            className="filter-select"
            value={om}
            onChange={(e) => setQueueFilter('om', e.target.value)}
          >
            <option value="">All</option>
            {operatingModels.map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </select>
        </div>
        <div className="filter-group">
          <div className="filter-label">Age Band</div>
          <select
            className="filter-select"
            value={band}
            onChange={(e) => setQueueFilter('band', e.target.value)}
          >
            <option value="">All</option>
            {BAND_ORDER.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
        </div>
        <div className="filter-group">
          <div className="filter-label">Review Status</div>
          <select
            className="filter-select"
            value={status}
            onChange={(e) => setQueueFilter('status', e.target.value)}
          >
            <option value="">All</option>
            {['Pending', 'Accepted', 'Modified', 'Rejected', 'Closed'].map((s) => (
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
            placeholder="SKU, description, category..."
            value={search}
            onChange={(e) => setQueueFilter('search', e.target.value)}
          />
        </div>
        <button
          className={`btn ${activeFilterCount > 0 ? 'btn-danger' : ''} btn-sm`}
          onClick={clearQueueFilters}
        >
          {activeFilterCount > 0 ? `Clear filters (${activeFilterCount})` : 'Clear filters'}
        </button>
      </div>

      <div className="kpi-row">
        <div className="kpi-card">
          <div className="kpi-label">Total Exceptions</div>
          <div className="kpi-value">{fmtNum(filtered.length)}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Terminal</div>
          <div className="kpi-value" style={{ color: BAND_COLOR['Terminal'] }}>
            {fmtNum(byBand['Terminal'] || 0)}
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Aged</div>
          <div className="kpi-value" style={{ color: BAND_COLOR['Aged'] }}>
            {fmtNum(byBand['Aged'] || 0)}
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Watch</div>
          <div className="kpi-value" style={{ color: '#8A6D00' }}>
            {fmtNum(byBand['Watch'] || 0)}
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Pending Review</div>
          <div className="kpi-value">{fmtNum(pendingCount)}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Awaiting Notification</div>
          <div className="kpi-value" style={{ color: notNotified > 0 ? '#B3212C' : '' }}>
            {fmtNum(notNotified)}
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Aged+Terminal Value</div>
          <div className="kpi-value">{fmtMoney(atRiskValue)}</div>
        </div>
      </div>

      <div className="panel">
        <div className="panel-title">
          <span>Prioritised Exception List</span>
          <span className="subtle">Click a row to open the action panel</span>
        </div>
        <div className="table-wrap">
          <table className="dtable">
            <thead>
              <tr>
                <th>Rank</th>
                <th>SKU</th>
                <th>Description</th>
                <th>Operating Model</th>
                <th>Age Band</th>
                <th>Age (Days)</th>
                <th>Inventory Value</th>
                <th>Recommended Action</th>
                <th>Status</th>
                <th>Notification</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {display.length > 0 ? (
                display.map((e) => {
                  const notif = latestNotif(e.id);
                  return (
                    <tr
                      key={e.id}
                      className="clickable"
                      onClick={() => openDrawer(e.id)}
                    >
                      <td>{e.priority_rank}</td>
                      <td className="mono">{e.sku}</td>
                      <td>{e.desc}</td>
                      <td>{e.operating_model}</td>
                      <td>
                        <span className={`badge ${getBandBadgeClass(e.age_band)}`}>
                          <span
                            className="badge-dot"
                            style={{ background: BAND_COLOR[e.age_band] }}
                          ></span>
                          {e.age_band}
                        </span>
                      </td>
                      <td>{e.age_days}</td>
                      <td>{fmtMoney(e.inv_value)}</td>
                      <td className="subtle" style={{ whiteSpace: 'normal', maxWidth: '200px' }}>
                        {e.recommended_action}
                      </td>
                      <td>
                        <span className={`badge ${getStatusBadgeClass(e.review_status)}`}>
                          {e.review_status}
                        </span>
                      </td>
                      <td>
                        {notif ? (
                          <span className={`badge ${getAckBadgeClass(notif.ack_status)}`}>
                            {notif.ack_status}
                          </span>
                        ) : (
                          <button
                            className="btn btn-sm"
                            style={{ color: 'var(--accent)', borderColor: 'var(--accent)' }}
                            onClick={(ev) => {
                              ev.stopPropagation();
                              sendNotification(e.id);
                            }}
                          >
                            Send notification
                          </button>
                        )}
                      </td>
                      <td>
                        <span
                          className="action-link"
                          onClick={(ev) => {
                            ev.stopPropagation();
                            openDrawer(e.id);
                          }}
                        >
                          Open &rarr;
                        </span>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={11}>
                    <div className="empty-state">No exceptions match the current filters.</div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="table-footer">
          Showing {display.length} of {filtered.length} exceptions (sorted by priority rank)
        </div>
      </div>
    </div>
  );
};
