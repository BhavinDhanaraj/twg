import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { ReviewStatus, ChannelType } from '../../types';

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
        return '#FF9F1C';
      case 'Aged':
        return '#E63946';
      case 'Watch':
        return '#D9A400';
      case 'Healthy':
        return '#2E9E5B';
      default:
        return '#8A8886';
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
              {exc.sku} <span className="subtle">&middot; {exc.desc}</span>
            </div>
            <div className="subtle" style={{ marginTop: '4px' }}>
              {exc.operating_model} &middot; Priority Rank #{exc.priority_rank}
            </div>
          </div>
          <button className="drawer-close" onClick={closeDrawer}>
            &times;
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
              <div className="field-value">{exc.age_days}</div>
            </div>
            <div className="field">
              <div className="field-label">Units</div>
              <div className="field-value">{exc.units.toLocaleString()}</div>
            </div>
            <div className="field">
              <div className="field-label">Inventory Value</div>
              <div className="field-value">{fmtMoney(exc.inv_value)}</div>
            </div>
          </div>

          <div className="field" style={{ marginBottom: '16px' }}>
            <div className="field-label">Agent Recommendation & Rationale</div>
            <div className="rationale-box">
              <b>{exc.recommended_action}</b>
              <br />
              {exc.rationale}
            </div>
          </div>

          <hr className="divider" />

          <div className="section-label">
            Notification <span className="subtle" style={{ fontWeight: 400 }}>(via Microsoft Graph API, not Power Automate)</span>
          </div>

          {needsEscalation && (
            <div className="config-note" style={{ background: '#FDECEC', borderColor: '#F3B4B8', color: '#8A1A20' }}>
              No acknowledgment after 72h on a Terminal-band item. Recommend escalating to <b>{finalApprover.name}</b> ({finalApprover.role}) per SOP.
            </div>
          )}

          <div className="field-grid" style={{ marginBottom: '10px' }}>
            <div className="field">
              <div className="field-label">Recipient</div>
              <select
                className="filter-select"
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
                value={channel}
                onChange={(e) => setChannel(e.target.value as ChannelType)}
              >
                <option value="Teams">Teams Adaptive Card</option>
                <option value="Email">Email</option>
              </select>
            </div>
          </div>

          <div style={{ marginBottom: '14px' }}>
            <button
              className="btn btn-primary btn-sm"
              onClick={() => sendNotification(exc.id, channel, recipient, false)}
            >
              {latestNotif ? 'Resend notification' : 'Send notification'}
            </button>
            {needsEscalation && (
              <button
                className="btn btn-danger btn-sm"
                style={{ marginLeft: '8px' }}
                onClick={() => sendNotification(exc.id, 'Email', finalApprover.name, true)}
              >
                Escalate to {finalApprover.name.split(' ')[0]}
              </button>
            )}
          </div>

          {excNotifs.length > 0 ? (
            <>
              <div className="field-label" style={{ marginBottom: '8px' }}>
                Notification & Acknowledgment Timeline
              </div>
              <ul className="notif-timeline">
                {excNotifs.map((n) => (
                  <li key={n.id}>
                    <span
                      className="timeline-dot"
                      style={{
                        background:
                          n.ack_status === 'Acknowledged'
                            ? '#2E9E5B'
                            : n.ack_status === 'Not Acknowledged'
                            ? '#E63946'
                            : '#D9A400'
                      }}
                    ></span>
                    <div>
                      <div>
                        <span className={`chip chip-${n.channel.toLowerCase()}`}>
                          {n.channel}
                        </span>{' '}
                        sent to <b>{n.recipient}</b> &middot; {timeAgo(n.sent_time)}
                      </div>
                      <div className="subtle">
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
                        {n.escalated && (
                          <span className="badge badge-escalated" style={{ marginLeft: '6px' }}>
                            Escalated
                          </span>
                        )}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <div className="subtle" style={{ marginBottom: '10px' }}>
              No notification has been sent for this exception yet.
            </div>
          )}

          <hr className="divider" />

          <div className="section-label">
            Reviewer Decision (written directly to the platform's Review_Status table)
          </div>

          <div className="decision-btns">
            <button
              className={`decision-btn ${selectedDecision === 'Accepted' ? 'sel-accept' : ''}`}
              onClick={() => setSelectedDecision('Accepted')}
            >
              &#10003; Accept
            </button>
            <button
              className={`decision-btn ${selectedDecision === 'Modified' ? 'sel-modify' : ''}`}
              onClick={() => setSelectedDecision('Modified')}
            >
              &#9998; Modify
            </button>
            <button
              className={`decision-btn ${selectedDecision === 'Rejected' ? 'sel-reject' : ''}`}
              onClick={() => setSelectedDecision('Rejected')}
            >
              &#10005; Reject
            </button>
          </div>

          <div className="field">
            <div className="field-label">Comments</div>
            <textarea
              className="comment-box"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="e.g., Approved for markdown - coordinate with store ops before execution."
            />
          </div>
        </div>

        <div className="drawer-footer">
          <span className="subtle">Current status: <span className="badge badge-pending">{exc.review_status}</span></span>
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
