import React from 'react';
import { useApp } from '../../context/AppContext';
import { AgeBand } from '../../types';

export const OverviewView: React.FC = () => {
  const { exceptions, notifications, auditLog, navigate, openDrawer } = useApp();

  const BAND_ORDER: AgeBand[] = ['Terminal', 'Aged', 'Watch', 'Healthy'];
  const BAND_COLOR: Record<AgeBand, string> = {
    Terminal: '#FF9F1C',
    Aged: '#E63946',
    Watch: '#D9A400',
    Healthy: '#2E9E5B',
    'Data Issue': '#8A8886'
  };

  const valid = exceptions.filter((e) => !e.dq_issue);
  const dqCount = exceptions.filter((e) => e.dq_issue).length;

  const byBandCount: Record<string, number> = {};
  const byBandValue: Record<string, number> = {};

  BAND_ORDER.forEach((b) => {
    byBandCount[b] = valid.filter((e) => e.age_band === b).length;
    byBandValue[b] = valid.filter((e) => e.age_band === b).reduce((s, e) => s + e.inv_value, 0);
  });

  const totalValue = valid.reduce((s, e) => s + e.inv_value, 0);
  const healthyPct = totalValue ? (byBandValue['Healthy'] / totalValue) * 100 : 0;
  const atRiskValue = (byBandValue['Aged'] || 0) + (byBandValue['Terminal'] || 0);
  const pendingCount = valid.filter((e) => e.review_status === 'Pending').length;
  const notAck = notifications.filter((n) => n.ack_status === 'Not Acknowledged').length;

  const nowTime = new Date().getTime();
  const decidedToday = auditLog.filter(
    (a) => (nowTime - new Date(a.timestamp).getTime()) / 3600000 < 24
  ).length;

  const operatingModels = Array.from(new Set(valid.map((e) => e.operating_model)));
  const omHealth = operatingModels
    .map((om) => {
      const omRows = valid.filter((e) => e.operating_model === om);
      const omTotal = omRows.reduce((s, e) => s + e.inv_value, 0);
      const cellVals: Record<string, number> = {};
      BAND_ORDER.forEach((b) => {
        cellVals[b] = omRows.filter((e) => e.age_band === b).reduce((s, e) => s + e.inv_value, 0);
      });
      const healthyShare = omTotal ? (cellVals['Healthy'] / omTotal) * 100 : 0;
      return { om, omTotal, cellVals, healthyShare, skuCount: omRows.length };
    })
    .sort((a, b) => b.omTotal - a.omTotal);

  const fmtMoney = (v: number) => {
    if (v >= 1000000) return '$' + (v / 1000000).toFixed(2) + 'M';
    if (v >= 1000) return '$' + (v / 1000).toFixed(1) + 'K';
    return '$' + Math.round(v).toLocaleString();
  };

  const fmtNum = (v: number) => Number(v).toLocaleString();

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

  // SVG Gauge Visual
  const renderGauge = (pct: number) => {
    const size = 220;
    const cx = size / 2;
    const cy = size / 2 + 6;
    const r = 84;

    const angleForPct = (p: number) => 180 - (p / 100) * 180;
    const polar = (angleDeg: number) => {
      const rad = (angleDeg * Math.PI) / 180;
      return { x: cx + r * Math.cos(rad), y: cy - r * Math.sin(rad) };
    };

    const bandStops = [
      { to: 50, color: '#E63946' },
      { to: 75, color: '#D9A400' },
      { to: 100, color: '#2E9E5B' }
    ];

    let prevPct = 0;
    const trackPaths = bandStops.map((b) => {
      const a1 = polar(angleForPct(prevPct));
      const a2 = polar(angleForPct(b.to));
      const largeArc = b.to - prevPct > 50 ? 1 : 0;
      const path = (
        <path
          key={b.to}
          d={`M ${a1.x.toFixed(1)} ${a1.y.toFixed(1)} A ${r} ${r} 0 ${largeArc} 1 ${a2.x.toFixed(1)} ${a2.y.toFixed(1)}`}
          fill="none"
          stroke={`${b.color}22`}
          strokeWidth="18"
          strokeLinecap="butt"
        />
      );
      prevPct = b.to;
      return path;
    });

    const valEnd = polar(angleForPct(Math.min(100, Math.max(0, pct))));
    const valStart = polar(180);
    const largeArcVal = pct > 50 ? 1 : 0;
    const valColor = pct >= 75 ? '#2E9E5B' : pct >= 50 ? '#D9A400' : '#E63946';

    const valuePath = (
      <path
        d={`M ${valStart.x.toFixed(1)} ${valStart.y.toFixed(1)} A ${r} ${r} 0 ${largeArcVal} 1 ${valEnd.x.toFixed(1)} ${valEnd.y.toFixed(1)}`}
        fill="none"
        stroke={valColor}
        strokeWidth="18"
        strokeLinecap="round"
      />
    );

    return (
      <svg width={size} height={size * 0.72} viewBox={`0 0 ${size} ${size * 0.72}`}>
        {trackPaths}
        {valuePath}
        <text x={cx} y={cy - 8} textAnchor="middle" fontSize="30" fontWeight="800" fill={valColor}>
          {pct.toFixed(0)}%
        </text>
        <text x={cx} y={cy + 14} textAnchor="middle" fontSize="10.5" fill="#6B7280">
          % of Value Healthy
        </text>
        <text x={cx - r - 6} y={cy + 4} textAnchor="middle" fontSize="9" fill="#9CA3AF">
          0
        </text>
        <text x={cx + r + 6} y={cy + 4} textAnchor="middle" fontSize="9" fill="#9CA3AF">
          100
        </text>
      </svg>
    );
  };

  // SVG Donut Chart
  const renderDonut = (segments: { label: string; value: number; color: string }[], size = 150) => {
    const total = segments.reduce((a, s) => a + s.value, 0) || 1;
    const r = size / 2 - 18;
    const cx = size / 2;
    const cy = size / 2;
    const circ = 2 * Math.PI * r;

    let offset = 0;
    const circles = segments.map((s) => {
      const frac = s.value / total;
      const dash = frac * circ;
      const circle = (
        <circle
          key={s.label}
          cx={cx}
          cy={cy}
          r={r}
          fill="none"
          stroke={s.color}
          strokeWidth="28"
          strokeDasharray={`${dash.toFixed(2)} ${(circ - dash).toFixed(2)}`}
          strokeDashoffset={(-offset).toFixed(2)}
          transform={`rotate(-90 ${cx} ${cy})`}
        />
      );
      offset += dash;
      return circle;
    });

    return (
      <div style={{ display: 'flex', gap: '20px', alignItems: 'center', flexWrap: 'wrap' }}>
        <div>
          <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
            {circles}
            <text x={cx} y={cy - 3} textAnchor="middle" fontSize="17" fontWeight="700" fill="#1A1D21">
              {fmtMoney(total)}
            </text>
            <text x={cx} y={cy + 15} textAnchor="middle" fontSize="10" fill="#6B7280">
              Total Value
            </text>
          </svg>
        </div>
        <div>
          <div className="legend">
            {segments.map((s) => (
              <div key={s.label} className="legend-item">
                <span className="legend-swatch" style={{ background: s.color }}></span>
                {s.label}: {((s.value / total) * 100).toFixed(1)}%
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div>
      <div className="kpi-row">
        <div className="kpi-card">
          <div className="kpi-label">Total Inventory Value</div>
          <div className="kpi-value">{fmtMoney(totalValue)}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Healthy Value</div>
          <div className="kpi-value" style={{ color: BAND_COLOR['Healthy'] }}>
            {fmtMoney(byBandValue['Healthy'])}
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">At-Risk Value (Aged+Terminal)</div>
          <div className="kpi-value" style={{ color: BAND_COLOR['Aged'] }}>
            {fmtMoney(atRiskValue)}
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Pending Review</div>
          <div className="kpi-value">{fmtNum(pendingCount)}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Data Quality Issues</div>
          <div className="kpi-value" style={{ color: dqCount > 0 ? '#57534E' : '' }}>
            {fmtNum(dqCount)}
          </div>
        </div>
      </div>

      <div className="visual-row">
        <div className="panel visual-third" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div className="panel-title" style={{ width: '100%' }}>
            <span>Inventory Health Score</span>
            <span className="subtle">Gauge visual</span>
          </div>
          {renderGauge(healthyPct)}
          <div style={{ display: 'flex', gap: '14px', marginTop: '6px', fontSize: '11px', color: 'var(--subtext)' }}>
            <span>
              <span style={{ color: BAND_COLOR['Aged'], fontWeight: 700 }}>&#9679;</span> 0-50 At Risk
            </span>
            <span>
              <span style={{ color: BAND_COLOR['Watch'], fontWeight: 700 }}>&#9679;</span> 50-75 Watch
            </span>
            <span>
              <span style={{ color: BAND_COLOR['Healthy'], fontWeight: 700 }}>&#9679;</span> 75-100 Healthy
            </span>
          </div>
        </div>

        <div className="panel visual-third">
          <div className="panel-title">
            <span>Value by Age Band</span>
            <span className="subtle">Donut chart</span>
          </div>
          {renderDonut(
            BAND_ORDER.map((b) => ({
              label: b,
              value: byBandValue[b] || 0,
              color: BAND_COLOR[b]
            })),
            150
          )}
        </div>

        <div className="panel visual-third">
          <div className="panel-title">
            <span>Inventory Health Breakdown</span>
          </div>
          {BAND_ORDER.map((b) => (
            <div className="health-stat-row" key={b}>
              <span className="health-pill">
                <span className="health-swatch" style={{ background: BAND_COLOR[b] }}></span>
                {b}
              </span>
              <span>{fmtNum(byBandCount[b] || 0)} SKUs</span>
              <span style={{ fontWeight: 700 }}>{fmtMoney(byBandValue[b] || 0)}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="panel">
        <div className="panel-title">
          <span>Inventory Health by Operating Model</span>
          <span className="subtle">Matrix + Healthy % bar, live data</span>
        </div>
        <div className="table-wrap">
          <table className="matrix">
            <thead>
              <tr>
                <th>Operating Model</th>
                <th style={{ textAlign: 'right' }}>SKUs</th>
                {BAND_ORDER.map((b) => (
                  <th key={b} style={{ textAlign: 'right' }}>
                    {b}
                  </th>
                ))}
                <th style={{ textAlign: 'right' }}>Total Value</th>
                <th style={{ textAlign: 'left', paddingLeft: '12px' }}>Healthy %</th>
              </tr>
            </thead>
            <tbody>
              {omHealth.map((r) => (
                <tr key={r.om}>
                  <td className="rowlabel">{r.om}</td>
                  <td style={{ textAlign: 'right' }}>{fmtNum(r.skuCount)}</td>
                  {BAND_ORDER.map((b) => {
                    const v = r.cellVals[b] || 0;
                    return (
                      <td
                        key={b}
                        style={{
                          background: v > 0 ? BAND_COLOR[b] + '22' : 'transparent',
                          color: v > 0 ? BAND_COLOR[b] : '#C8C6C4',
                          fontWeight: v > 0 ? 600 : 400
                        }}
                      >
                        {v > 0 ? fmtMoney(v) : '-'}
                      </td>
                    );
                  })}
                  <td style={{ fontWeight: 700 }}>{fmtMoney(r.omTotal)}</td>
                  <td style={{ textAlign: 'left', paddingLeft: '12px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <div style={{ width: '90px', background: '#F3F2F1', height: '14px', borderRadius: '3px', overflow: 'hidden' }}>
                        <div
                          style={{
                            height: '100%',
                            width: `${r.healthyShare.toFixed(1)}%`,
                            background: BAND_COLOR['Healthy']
                          }}
                        ></div>
                      </div>
                      <span style={{ fontSize: '11.5px', color: 'var(--subtext)' }}>
                        {r.healthyShare.toFixed(1)}%
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="visual-row">
        <div className="panel visual-half">
          <div className="panel-title">
            <span>Action & Workflow</span>
          </div>
          <p className="subtle" style={{ marginTop: '-4px' }}>
            Everything a reviewer needs to act on an exception, send a notification, and track its acknowledgment &mdash; in one flow.
          </p>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginTop: '10px' }}>
            <button className="btn btn-primary btn-sm" onClick={() => navigate('queue')}>
              Open Exception Queue
            </button>
            <button className="btn btn-sm" onClick={() => navigate('notifications')}>
              Notifications
            </button>
            <button className="btn btn-sm" onClick={() => navigate('ack')}>
              Ack Tracking {notAck > 0 ? `(${notAck})` : ''}
            </button>
          </div>
        </div>

        <div className="panel visual-half">
          <div className="panel-title">
            <span>Today's Activity</span>
          </div>
          <div className="health-stat-row">
            <span>Decisions recorded today</span>
            <span style={{ fontWeight: 700 }}>{decidedToday}</span>
          </div>
          <div className="health-stat-row">
            <span>Notifications unacknowledged</span>
            <span style={{ fontWeight: 700, color: notAck > 0 ? BAND_COLOR['Aged'] : BAND_COLOR['Healthy'] }}>
              {notAck}
            </span>
          </div>
          <div className="health-stat-row">
            <span>Exceptions pending review</span>
            <span style={{ fontWeight: 700 }}>{pendingCount}</span>
          </div>
        </div>
      </div>

      <div className="panel">
        <div className="panel-title">
          <span>Recent Decisions</span>
          <span className="action-link" onClick={() => navigate('audit')}>
            View full Audit Log &rarr;
          </span>
        </div>
        <div className="table-wrap">
          <table className="dtable">
            <thead>
              <tr>
                <th>Timestamp</th>
                <th>SKU</th>
                <th>Actor</th>
                <th>Decision</th>
                <th>Comment</th>
              </tr>
            </thead>
            <tbody>
              {auditLog.slice(0, 8).map((a) => (
                <tr key={a.id}>
                  <td className="subtle">{fmtDateTime(a.timestamp)}</td>
                  <td className="mono action-link" onClick={() => openDrawer(a.exception_id)}>
                    {a.sku}
                  </td>
                  <td>{a.actor}</td>
                  <td>
                    <span
                      className={`badge ${
                        a.action === 'Accepted'
                          ? 'badge-accepted'
                          : a.action === 'Modified'
                          ? 'badge-modified'
                          : a.action === 'Rejected'
                          ? 'badge-rejected'
                          : 'badge-closed'
                      }`}
                    >
                      {a.action}
                    </span>
                  </td>
                  <td className="subtle">{a.comment || <i>&mdash;</i>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
