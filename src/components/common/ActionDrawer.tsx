import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { ReviewStatus, ChannelType } from '../../types';
import { X, Send, AlertTriangle, CheckCircle, Edit3, XCircle } from 'lucide-react';

export const ActionDrawer: React.FC = () => {
  const {
    drawerExcId,
    closeDrawer,
    exceptions,
    notifications,
    reviewers,
    finalApprover,
    submitDecision,
    sendNotification
  } = useApp();

  const [selectedDecision, setSelectedDecision] = useState<ReviewStatus | null>(null);
  const [comment, setComment] = useState('');
  const [recipient, setRecipient] = useState('');
  const [channel, setChannel] = useState<ChannelType>('Teams');

  const exc = exceptions.find((e) => e.id === drawerExcId);

  useEffect(() => {
    if (exc) {
      setRecipient(exc.reviewer);
      setSelectedDecision(null);
      setComment(exc.comment || '');
    }
  }, [exc]);

  if (!drawerExcId || !exc) {
    return (
      <div className={`drawer-overlay ${drawerExcId ? 'open' : ''}`} onClick={closeDrawer}>
        <div className="drawer" onClick={(e) => e.stopPropagation()} />
      </div>
    );
  }

  const excNotifs = notifications
    .filter((n) => n.exception_id === exc.id)
    .sort((a, b) => new Date(b.sent_time).getTime() - new Date(a.sent_time).getTime());

  const latestNotif = excNotifs[0] || null;
  const now = new Date().getTime();
  const needsEscalation =
    exc.age_band === 'Terminal' &&
    latestNotif &&
    latestNotif.ack_status === 'Not Acknowledged' &&
    (now - new Date(latestNotif.sent_time).getTime()) / 3600000 > 72;

  const getBandBadgeClass = (band: string) => {
    switch (band) {
      case 'Terminal':
        return 'badge-terminal';
      case 'Aged':
        return 'badge-aged';
      case 'Watch':
        return 'badge-watch';
      case 'Healthy':
        return 'badge-healthy';
      default:
        return 'badge-dataissue';
    }
  };

  const getBandColor = (band: string) => {
    switch (band) {
      case 'Terminal':
        return '#E63946';
      case 'Aged':
        return '#F4A261';
      case 'Watch':
        return '#E7C169';
      case 'Healthy':
        return '#2A9D8F';
      default:
        return '#64748B';
    }
  };

  const timeAgo = (iso: string | null) => {
    if (!iso) return '-';
    const hrs = Math.round((now - new Date(iso).getTime()) / 3600000);
    if (hrs < 1) return 'just now';
    if (hrs < 24) return hrs + 'h ago';
    return Math.round(hrs / 24) + 'd ago';
  };

  const fmtMoney = (v: number) => {
    if (v >= 1000000) return '$' + (v / 1000000).toFixed(2) + 'M';
    if (v >= 1000) return '$' + (v / 1000).toFixed(1) + 'K';
    return '$' + Math.round(v).toLocaleString();
  };

  const handleDecisionSubmit = () => {
    if (!selectedDecision) return;
    submitDecision(exc.id, selectedDecision, comment);
  };

  return (
    <div className={`drawer-overlay ${drawerExcId ? 'open' : ''}`} onClick={closeDrawer}>
      <div className="drawer" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <div>
            <div className="drawer-header-title">
              {exc.sku} <span className="subtle" style={{ fontWeight: 400 }}>&middot; {exc.desc}</span>
            </div>
            <div className="subtle" style={{ marginTop: '4px', fontSize: '12px' }}>
              {exc.operating_model} &middot; Priority Rank #{exc.priority_rank}
            </div>
          </div>
          <button className="drawer-close" onClick={closeDrawer}>
            <X size={20} />
          </button>
        </div>

        <div className="drawer-body">
          <div className="field-grid">
            <div className="field">
              <div className="field-label">Age Band</div>
              <div className="field-value">
                <span className={`badge ${getBandBadgeClass(exc.age_band)}`}>
                  <span className="badge-dot" style={{ background: getBandColor(exc.age_band) }}></span>
                  {exc.age_band}
                </span>
              </div>
            </div>
            <div className="field">
              <div className="field-label">Age (Days)</div>
              <div className="field-value">{exc.age_days} days</div>
            </div>
            <div className="field">
              <div className="field-label">Units in Scope</div>
              <div className="field-value">{exc.units.toLocaleString()}</div>
            </div>
            <div className="field">
              <div className="field-label">Inventory Value</div>
              <div className="field-value">{fmtMoney(exc.inv_value)}</div>
            </div>
          </div>

          <div className="field" style={{ marginBottom: '20px' }}>
            <div className="field-label">Agent Recommendation & Rationale</div>
            <div className="rationale-box">
              <b style={{ color: '#0F172A' }}>{exc.recommended_action}</b>
              <br />
              <span style={{ color: '#475569' }}>{exc.rationale}</span>
            </div>
          </div>

          <hr className="divider" style={{ border: 'none', borderTop: '1px solid #E2E8F0', margin: '20px 0' }} />

          <div className="section-label" style={{ fontSize: '13px', fontWeight: 600, marginBottom: '12px' }}>
            Graph API Notification Dispatch
          </div>

          {needsEscalation && (
            <div className="panel" style={{ background: '#FEE2E2', border: '1px solid #FCA5A5', color: '#991B1B', padding: '12px', fontSize: '12px', marginBottom: '14px' }}>
              No acknowledgment after 72h on a Terminal-band item. SOP recommends escalating to <b>{finalApprover.name}</b> ({finalApprover.role}).
            </div>
          )}

          <div className="field-grid" style={{ marginBottom: '14px' }}>
            <div className="field">
              <div className="field-label">Recipient</div>
              <select
                className="filter-select"
                style={{ width: '100%' }}
                value={recipient}
                onChange={(e) => setRecipient(e.target.value)}
              >
                {reviewers.map((r) => (
                  <option key={r.name} value={r.name}>
                    {r.name} ({r.role})
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <div className="field-label">Channel</div>
              <select
                className="filter-select"
                style={{ width: '100%' }}
                value={channel}
                onChange={(e) => setChannel(e.target.value as ChannelType)}
              >
                <option value="Teams">Teams Adaptive Card</option>
                <option value="Email">Email</option>
              </select>
            </div>
          </div>

          <div style={{ marginBottom: '18px', display: 'flex', gap: '8px' }}>
            <button
              className="btn btn-primary btn-sm"
              onClick={() => sendNotification(exc.id, channel, recipient, false)}
            >
              <Send size={14} /> {latestNotif ? 'Resend notification' : 'Send notification'}
            </button>
            {needsEscalation && (
              <button
                className="btn btn-danger btn-sm"
                onClick={() => sendNotification(exc.id, 'Email', finalApprover.name, true)}
              >
                <AlertTriangle size={14} /> Escalate to {finalApprover.name.split(' ')[0]}
              </button>
            )}
          </div>

          {excNotifs.length > 0 && (
            <div style={{ marginBottom: '20px' }}>
              <div className="field-label" style={{ marginBottom: '8px' }}>
                Notification & Acknowledgment Timeline
              </div>
              <div className="timeline">
                {excNotifs.map((n) => (
                  <div key={n.id} className="timeline-item">
                    <div
                      className="timeline-dot"
                      style={{
                        background:
                          n.ack_status === 'Acknowledged'
                            ? '#2A9D8F'
                            : n.ack_status === 'Not Acknowledged'
                            ? '#E63946'
                            : '#F4A261'
                      }}
                    />
                    <div>
                      <div style={{ fontSize: '12.5px' }}>
                        <span className={`chip chip-${n.channel.toLowerCase()}`}>
                          {n.channel}
                        </span>{' '}
                        sent to <b>{n.recipient}</b> &middot; {timeAgo(n.sent_time)}
                      </div>
                      <div className="subtle" style={{ fontSize: '11px', marginTop: '2px' }}>
                        Status:{' '}
                        <span
                          className={`badge ${
                            n.ack_status === 'Acknowledged'
                              ? 'badge-acknowledged'
                              : n.ack_status === 'Delivered'
                              ? 'badge-delivered'
                              : 'badge-notacknowledged'
                          }`}
                        >
                          {n.ack_status}
                        </span>
                        {n.ack_time ? ` &middot; Acknowledged ${timeAgo(n.ack_time)}` : ''}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <hr className="divider" style={{ border: 'none', borderTop: '1px solid #E2E8F0', margin: '20px 0' }} />

          <div className="section-label" style={{ fontSize: '13px', fontWeight: 600, marginBottom: '12px' }}>
            Reviewer Decision (Persisted to Platform Ledger)
          </div>

          <div className="decision-btns">
            <button
              className={`decision-btn ${selectedDecision === 'Accepted' ? 'sel-accept' : ''}`}
              onClick={() => setSelectedDecision('Accepted')}
            >
              <CheckCircle size={14} style={{ display: 'inline', marginRight: '4px' }} /> Accept
            </button>
            <button
              className={`decision-btn ${selectedDecision === 'Modified' ? 'sel-modify' : ''}`}
              onClick={() => setSelectedDecision('Modified')}
            >
              <Edit3 size={14} style={{ display: 'inline', marginRight: '4px' }} /> Modify
            </button>
            <button
              className={`decision-btn ${selectedDecision === 'Rejected' ? 'sel-reject' : ''}`}
              onClick={() => setSelectedDecision('Rejected')}
            >
              <XCircle size={14} style={{ display: 'inline', marginRight: '4px' }} /> Reject
            </button>
          </div>

          <div className="field">
            <div className="field-label">Comments & Execution Instructions</div>
            <textarea
              className="comment-box"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="e.g., Approved for 25% clearance markdown - coordinate store execution."
            />
          </div>
        </div>

        <div className="drawer-footer">
          <span className="subtle">Current Status: <span className={`badge ${exc.review_status === 'Accepted' ? 'badge-accepted' : exc.review_status === 'Modified' ? 'badge-modified' : exc.review_status === 'Rejected' ? 'badge-rejected' : 'badge-pending'}`}>{exc.review_status}</span></span>
          <button
            className="btn btn-primary"
            disabled={!selectedDecision}
            onClick={handleDecisionSubmit}
          >
            Submit Decision
          </button>
        </div>
      </div>
    </div>
  );
};
