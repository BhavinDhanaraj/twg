import React from 'react';
import { useApp } from '../../context/AppContext';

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
      year: 'numeric',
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
          <div className="kpi-value" style={{ color: '#1B54C4' }}>
            {withinSla.length.toLocaleString()}
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Overdue (&gt; 48h SLA)</div>
          <div className="kpi-value" style={{ color: '#B3212C' }}>
            {overdue.length.toLocaleString()}
          </div>
        </div>
      </div>

      <div className="panel">
        <div className="panel-title">
          <span>Overdue Acknowledgments</span>
          <span className="subtle">SOP SLA: {ACK_SLA_HOURS}h</span>
        </div>
        {overdue.length === 0 ? (
          <div className="empty-state">
            No overdue acknowledgments &mdash; all notifications are within SLA.
          </div>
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
                  <th>Hours Elapsed</th>
                  <th>SLA</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {overdue.map((n) => {
                  const exc = exceptions.find((e) => e.id === n.exception_id);
                  const hrs = Math.round((now - new Date(n.sent_time).getTime()) / 3600000);
                  const pct = Math.min(100, (hrs / (ACK_SLA_HOURS * 2)) * 100);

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
                      <td>{hrs}h</td>
                      <td style={{ width: '120px' }}>
                        <div className="progress-track">
                          <div
                            className="progress-fill"
                            style={{
                              width: `${pct}%`,
                              background: hrs > ACK_SLA_HOURS ? '#E63946' : '#D9A400'
                            }}
                          ></div>
                        </div>
                      </td>
                      <td>
                        {exc && exc.age_band === 'Terminal' ? (
                          <span
                            className="action-link"
                            style={{ color: '#B3212C' }}
                            onClick={() => escalateNotification(n.id)}
                          >
                            Escalate to {finalApprover.name.split(' ')[0]}
                          </span>
                        ) : (
                          <span
                            className="action-link"
                            onClick={() => openDrawer(n.exception_id)}
                          >
                            Resend / Open
                          </span>
                        )}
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
        </div>
        <div className="table-wrap">
          <table className="dtable">
            <thead>
              <tr>
                <th>SKU</th>
                <th>Recipient</th>
                <th>Channel</th>
                <th>Sent</th>
                <th>Status</th>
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
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="table-footer">
          Showing {Math.min(100, openNotifs.length)} of {openNotifs.length} open notifications
        </div>
      </div>
    </div>
  );
};
