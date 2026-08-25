import React from 'react';
import { useApp } from '../../context/AppContext';
import { EmptyState } from '../common/EmptyState';
import { AlertOctagon, Eye, RefreshCw } from 'lucide-react';

const ACK_SLA_HOURS = 48;

export const AckTrackingView: React.FC = () => {
  const { notifications, exceptions, finalApprover, escalateNotification, openDrawer } = useApp();

  const now = new Date().getTime();
  const openNotifs = notifications.filter((n) => n.ack_status !== 'Acknowledged');

  const overdue = openNotifs
    .filter((n) => (now - new Date(n.sent_time).getTime()) / 3600000 > ACK_SLA_HOURS)
    .sort((a, b) => new Date(a.sent_time).getTime() - new Date(b.sent_time).getTime());

  const withinSla = openNotifs.filter(
    (n) => (now - new Date(n.sent_time).getTime()) / 3600000 <= ACK_SLA_HOURS
  );

  const ackRate = notifications.length
    ? (notifications.filter((n) => n.ack_status === 'Acknowledged').length / notifications.length) * 100
    : 0;

  const acked = notifications.filter((n) => n.ack_status === 'Acknowledged' && n.ack_time);
  const avgAckHours = acked.length
    ? acked.reduce(
        (s, n) => s + (new Date(n.ack_time!).getTime() - new Date(n.sent_time).getTime()) / 3600000,
        0
      ) / acked.length
    : 0;

  const fmtDateTime = (iso: string) => {
    if (!iso) return '-';
    return new Date(iso).toLocaleString('en-NZ', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const timeAgo = (iso: string) => {
    if (!iso) return '-';
    const hrs = Math.round((now - new Date(iso).getTime()) / 3600000);
    if (hrs < 1) return 'just now';
    if (hrs < 24) return hrs + 'h ago';
    return Math.round(hrs / 24) + 'd ago';
  };

  const getBandBadgeClass = (b: string) => {
    switch (b) {
      case 'Terminal': return 'badge-terminal';
      case 'Aged': return 'badge-aged';
      case 'Watch': return 'badge-watch';
      case 'Healthy': return 'badge-healthy';
      default: return 'badge-dataissue';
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
      <div className="kpi-row">
        <div className="kpi-card">
          <div className="kpi-label">Overall Ack Rate</div>
          <div className="kpi-value">
            {ackRate.toFixed(0)}
            <span className="kpi-sub">%</span>
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Avg Time to Acknowledge</div>
          <div className="kpi-value">
            {avgAckHours.toFixed(0)}
            <span className="kpi-sub">hrs</span>
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Within SLA (&lt; 48h)</div>
          <div className="kpi-value" style={{ color: '#2A6FDB' }}>
            {withinSla.length.toLocaleString()}
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Overdue (&gt; 48h SLA)</div>
          <div className="kpi-value" style={{ color: '#E63946' }}>
            {overdue.length.toLocaleString()}
          </div>
        </div>
      </div>

      <div className="panel">
        <div className="panel-title">
          <span>Overdue Acknowledgments SLA Monitoring</span>
          <span className="subtle">Slim 4px Gradient SLA Bars &middot; SOP SLA: {ACK_SLA_HOURS}h</span>
        </div>

        {overdue.length === 0 ? (
          <EmptyState
            title="All notifications are within SLA"
            message="No overdue acknowledgments — all open alerts are progressing under 48h SLA."
          />
        ) : (
          <div className="table-wrap">
            <table className="dtable">
              <thead>
                <tr>
                  <th>SKU</th>
                  <th>Age Band</th>
                  <th>Recipient</th>
                  <th>Channel</th>
                  <th>Sent</th>
                  <th>Elapsed</th>
                  <th style={{ width: '160px' }}>SLA Time Elapsed</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {overdue.map((n) => {
                  const exc = exceptions.find((e) => e.id === n.exception_id);
                  const hrs = Math.round((now - new Date(n.sent_time).getTime()) / 3600000);
                  const pct = Math.min(100, (hrs / (ACK_SLA_HOURS * 2)) * 100);

                  // Gradient transition based on time elapsed
                  const gradient =
                    hrs > ACK_SLA_HOURS
                      ? 'linear-gradient(90deg, #F4A261 0%, #E63946 100%)'
                      : 'linear-gradient(90deg, #2A9D8F 0%, #F4A261 100%)';

                  return (
                    <tr key={n.id}>
                      <td className="mono action-link" onClick={() => openDrawer(n.exception_id)}>
                        {n.sku}
                      </td>
                      <td>
                        {exc ? (
                          <span className={`badge ${getBandBadgeClass(exc.age_band)}`}>
                            {exc.age_band}
                          </span>
                        ) : (
                          '-'
                        )}
                      </td>
                      <td>{n.recipient}</td>
                      <td>
                        <span className={`chip chip-${n.channel.toLowerCase()}`}>{n.channel}</span>
                      </td>
                      <td className="subtle">{fmtDateTime(n.sent_time)}</td>
                      <td style={{ fontWeight: 600, color: hrs > ACK_SLA_HOURS ? '#E63946' : '#0F172A' }}>{hrs}h</td>
                      <td>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                          <div className="sla-bar-track">
                            <div
                              className="sla-bar-fill"
                              style={{
                                width: `${pct}%`,
                                background: gradient
                              }}
                            ></div>
                          </div>
                          <span className="subtle" style={{ fontSize: '10px' }}>
                            {pct.toFixed(0)}% of max SLA threshold
                          </span>
                        </div>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: '6px' }}>
                          {exc && exc.age_band === 'Terminal' ? (
                            <button
                              className="btn btn-danger btn-sm tooltip-wrap"
                              data-tooltip={`Escalate to ${finalApprover.name}`}
                              onClick={() => escalateNotification(n.id)}
                            >
                              <AlertOctagon size={14} /> Escalate
                            </button>
                          ) : (
                            <button
                              className="btn btn-primary btn-sm tooltip-wrap"
                              data-tooltip="Resend Alert / Inspect"
                              onClick={() => openDrawer(n.exception_id)}
                            >
                              <RefreshCw size={14} /> Resend
                            </button>
                          )}
                          <button
                            className="btn btn-icon btn-sm tooltip-wrap"
                            data-tooltip="Open Drawer"
                            onClick={() => openDrawer(n.exception_id)}
                          >
                            <Eye size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="panel">
        <div className="panel-title">
          <span>All Open (Un-Acknowledged) Notifications</span>
          <span className="subtle">Sticky Headers &middot; Real-time Feed</span>
        </div>
        {openNotifs.length > 0 ? (
          <div className="table-wrap">
            <table className="dtable">
              <thead>
                <tr>
                  <th>SKU</th>
                  <th>Recipient</th>
                  <th>Channel</th>
                  <th>Sent</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {openNotifs.slice(0, 100).map((n) => (
                  <tr key={n.id}>
                    <td className="mono action-link" onClick={() => openDrawer(n.exception_id)}>
                      {n.sku}
                    </td>
                    <td>{n.recipient}</td>
                    <td>
                      <span className={`chip chip-${n.channel.toLowerCase()}`}>{n.channel}</span>
                    </td>
                    <td className="subtle">{timeAgo(n.sent_time)}</td>
                    <td>
                      <span className={`badge ${getAckBadgeClass(n.ack_status)}`}>
                        {n.ack_status}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <button
                        className="btn btn-icon btn-sm tooltip-wrap"
                        data-tooltip="Open Drawer"
                        onClick={() => openDrawer(n.exception_id)}
                      >
                        <Eye size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState title="No open notifications" message="All notifications have been acknowledged." />
        )}
        <div className="table-footer">
          Showing {Math.min(100, openNotifs.length)} of {openNotifs.length} open notifications
        </div>
      </div>
    </div>
  );
};
