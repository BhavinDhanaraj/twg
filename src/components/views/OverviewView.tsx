import React from 'react';
import { useApp } from '../../context/AppContext';
import { AgeBand } from '../../types';
import { ClipboardList, Bell, CheckCircle2, ShieldAlert, ArrowUpRight } from 'lucide-react';

export const OverviewView: React.FC = () => {
  const { exceptions, notifications, auditLog, navigate, openDrawer } = useApp();

  const BAND_ORDER: AgeBand[] = ['Terminal', 'Aged', 'Watch', 'Healthy'];
  const BAND_COLOR: Record<AgeBand, string> = {
    Terminal: '#E63946',
    Aged: '#F4A261',
    Watch: '#E7C169',
    Healthy: '#2A9D8F',
    'Data Issue': '#64748B'
  };

  const valid = exceptions.filter((e) => !e.dq_issue);
  const dqCount = exceptions.filter((e) => e.dq_issue).length;
  const totalInventoryValue = valid.reduce((sum, e) => sum + e.inv_value, 0);
  const healthyValue = valid.filter((e) => e.age_band === 'Healthy').reduce((sum, e) => sum + e.inv_value, 0);
  const atRiskValue = valid.filter((e) => e.age_band === 'Aged' || e.age_band === 'Terminal').reduce((sum, e) => sum + e.inv_value, 0);
  const pendingCount = valid.filter((e) => e.review_status === 'Pending').length;
  const overdueCount = notifications.filter((n) => n.ack_status === 'Not Acknowledged').length;
  const decisionsToday = auditLog.filter((a) => {
    const hoursSince = (Date.now() - new Date(a.timestamp).getTime()) / 3600000;
    return hoursSince < 24;
  }).length;

  const healthyPct = totalInventoryValue ? (healthyValue / totalInventoryValue) * 100 : 0;

  const byBandValue: Record<string, number> = {};
  BAND_ORDER.forEach((band) => {
    byBandValue[band] = valid.filter((e) => e.age_band === band).reduce((sum, e) => sum + e.inv_value, 0);
  });

  const riskBreakdown = [
    { label: 'Healthy', value: healthyValue, color: BAND_COLOR.Healthy },
    { label: 'Watch', value: byBandValue['Watch'] || 0, color: BAND_COLOR.Watch },
    { label: 'Aged', value: byBandValue['Aged'] || 0, color: BAND_COLOR.Aged },
    { label: 'Terminal', value: byBandValue['Terminal'] || 0, color: BAND_COLOR.Terminal }
  ];

  const topExceptions = [...valid].sort((a, b) => a.priority_rank - b.priority_rank).slice(0, 4);
  const omSnapshot = Array.from(new Set(valid.map((e) => e.operating_model)))
    .map((om) => {
      const rows = valid.filter((e) => e.operating_model === om);
      const total = rows.reduce((sum, e) => sum + e.inv_value, 0);
      const atRisk = rows.filter((e) => e.age_band === 'Aged' || e.age_band === 'Terminal').reduce((sum, e) => sum + e.inv_value, 0);
      return { label: om, total, share: total ? (atRisk / total) * 100 : 0 };
    })
    .sort((a, b) => b.total - a.total);

  const fmtMoney = (v: number) => {
    if (v >= 1000000) return '$' + (v / 1000000).toFixed(2) + 'M';
    if (v >= 1000) return '$' + (v / 1000).toFixed(1) + 'K';
    return '$' + Math.round(v).toLocaleString();
  };

  const fmtNum = (value: number) => Number(value).toLocaleString();

  // Thin, elegant SVG Ring Gauge Component
  const renderRingGauge = (pct: number) => {
    const size = 180;
    const strokeWidth = 8;
    const radius = (size - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = circumference - (pct / 100) * circumference;

    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '10px 0' }}>
        <div style={{ position: 'relative', width: `${size}px`, height: `${size}px` }}>
          <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
            {/* Background ring */}
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              stroke="#E2E8F0"
              strokeWidth={strokeWidth}
              fill="transparent"
            />
            {/* Foreground progress arc with thin stroke */}
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              stroke="#2A9D8F"
              strokeWidth={strokeWidth}
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              fill="transparent"
              style={{ transition: 'stroke-dashoffset 1s ease-in-out' }}
            />
          </svg>
          {/* Central Percentage Value */}
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center'
            }}
          >
            <span style={{ fontSize: '32px', fontWeight: 700, color: '#0F172A', lineHeight: 1 }}>
              {pct.toFixed(0)}%
            </span>
            <span style={{ fontSize: '12px', fontWeight: 500, color: '#64748B', marginTop: '4px' }}>
              Healthy Stock
            </span>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="overview-shell">
      <div className="kpi-row">
        <div className="kpi-card">
          <div className="kpi-label">Inventory in scope</div>
          <div className="kpi-value">{fmtMoney(totalInventoryValue)}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Healthy</div>
          <div className="kpi-value" style={{ color: BAND_COLOR.Healthy }}>{fmtMoney(healthyValue)}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">At risk</div>
          <div className="kpi-value" style={{ color: BAND_COLOR.Terminal }}>{fmtMoney(atRiskValue)}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Action required</div>
          <div className="kpi-value">{fmtNum(pendingCount)}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Overdue notifications</div>
          <div className="kpi-value" style={{ color: BAND_COLOR.Terminal }}>{fmtNum(overdueCount)}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Data quality</div>
          <div className="kpi-value" style={{ color: '#64748B' }}>{fmtNum(dqCount)}</div>
        </div>
      </div>

      <div className="overview-grid">
        <div className="panel overview-block">
          <div className="panel-title">
            <span>Attention Required</span>
            <span className="subtle">Priority queue</span>
          </div>

          <div className="attention-stack">
            {topExceptions.map((exc) => (
              <button key={exc.id} className="attention-item" onClick={() => openDrawer(exc.id)}>
                <div className="attention-main">
                  <div>
                    <div className="mono" style={{ fontWeight: 600 }}>{exc.sku}</div>
                    <div className="subtle" style={{ fontSize: '12px', marginTop: '2px' }}>{exc.desc}</div>
                  </div>
                  <span className={`badge ${exc.age_band === 'Terminal' ? 'badge-terminal' : exc.age_band === 'Aged' ? 'badge-aged' : 'badge-watch'}`}>{exc.age_band}</span>
                </div>
                <div className="attention-meta">
                  <span>{exc.operating_model}</span>
                  <span>{exc.age_days}d</span>
                  <span>{fmtMoney(exc.inv_value)}</span>
                </div>
                <div className="attention-footer">
                  <strong style={{ fontSize: '12px' }}>{exc.recommended_action}</strong>
                  <span className="subtle">{exc.review_status}</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="panel overview-block">
          <div className="panel-title">
            <span>Inventory Health Mix</span>
            <span className="subtle">Ring Progress</span>
          </div>
          {renderRingGauge(healthyPct)}
          <div className="health-stack" style={{ marginTop: '12px' }}>
            {riskBreakdown.map((item) => {
              const pct = totalInventoryValue ? (item.value / totalInventoryValue) * 100 : 0;
              return (
                <div key={item.label} className="health-row">
                  <div className="health-row-label">
                    <span className="badge-dot" style={{ background: item.color, width: '8px', height: '8px' }}></span>
                    {item.label}
                  </div>
                  <div className="health-row-track">
                    <div className="health-row-fill" style={{ width: `${pct}%`, background: item.color }} />
                  </div>
                  <div className="health-row-value">{pct.toFixed(1)}%</div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="panel overview-block wide-block">
          <div className="panel-title">
            <span>Operating Model Risk</span>
            <span className="subtle">At-risk share by model</span>
          </div>
          <div className="om-list">
            {omSnapshot.map((om) => (
              <div key={om.label} className="om-row">
                <div className="om-label">{om.label}</div>
                <div className="om-track">
                  <div className="om-fill" style={{ width: `${Math.min(100, om.share)}%`, background: om.share > 50 ? BAND_COLOR.Terminal : BAND_COLOR.Aged }} />
                </div>
                <div className="om-value">{om.share.toFixed(0)}%</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="panel overview-bottom">
        <div className="panel-title">
          <span>Operational Pulse</span>
          <span className="subtle">Real-time status</span>
        </div>
        <div className="pulse-grid">
          <div className="pulse-box">
            <span className="pulse-label">Healthy Inventory</span>
            <strong>{healthyPct.toFixed(1)}%</strong>
          </div>
          <div className="pulse-box">
            <span className="pulse-label">Decisions Today</span>
            <strong>{decisionsToday}</strong>
          </div>
          <div className="pulse-box">
            <span className="pulse-label">Risk Value</span>
            <strong>{fmtMoney(atRiskValue)}</strong>
          </div>
          <div className="pulse-box">
            <span className="pulse-label">Quarantined Data</span>
            <strong>{dqCount}</strong>
          </div>
        </div>
      </div>

      <div className="panel action-panel">
        <div className="panel-title">
          <span>Quick Workflows</span>
        </div>
        <div className="action-row">
          <button className="btn btn-primary btn-sm" onClick={() => navigate('queue')}>
            <ClipboardList size={14} /> Open Exception Queue
          </button>
          <button className="btn btn-sm" onClick={() => navigate('notifications')}>
            <Bell size={14} /> Notifications
          </button>
          <button className="btn btn-sm" onClick={() => navigate('ack')}>
            <CheckCircle2 size={14} /> Ack Tracking
          </button>
        </div>
      </div>
    </div>
  );
};
