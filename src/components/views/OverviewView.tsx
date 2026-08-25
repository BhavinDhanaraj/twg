import React from 'react';
import { useApp } from '../../context/AppContext';
import { AgeBand } from '../../types';
import { ClipboardList, Bell, CheckCircle2, ShieldAlert, ArrowUpRight } from 'lucide-react';

export const OverviewView: React.FC = () => {
  const { exceptions, notifications, auditLog, navigate, openDrawer, layoutStyle } = useApp();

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
            <defs>
              <linearGradient id="gaugeGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#05CD99" />
                <stop offset="100%" stopColor="#18C8FF" />
              </linearGradient>
            </defs>
            {/* Background ring */}
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              stroke="rgba(255, 255, 255, 0.08)"
              strokeWidth={strokeWidth}
              fill="transparent"
            />
            {/* Foreground progress arc */}
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              stroke="url(#gaugeGrad)"
              strokeWidth={strokeWidth}
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              fill="transparent"
              style={{ transition: 'stroke-dashoffset 1s ease-in-out', filter: 'drop-shadow(0 0 6px rgba(5, 205, 153, 0.4))' }}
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
            <span style={{ fontSize: '34px', fontWeight: 700, color: '#FFFFFF', lineHeight: 1, letterSpacing: '-0.5px' }}>
              {pct.toFixed(0)}%
            </span>
            <span style={{ fontSize: '11px', fontWeight: 600, color: '#A3AED0', marginTop: '6px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Healthy Stock
            </span>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="overview-shell">
      {/* Vision UI Hero Summary Card */}
      <div className="vision-hero-card">
        <div>
          <div className="vision-hero-title">Welcome back, Sarah Jenkins</div>
          <div className="vision-hero-sub">
            The Snowflake business rule engine has identified <strong>{fmtNum(pendingCount)} active exceptions</strong> requiring reviewer decision. Total portfolio health is currently tracking at <strong>{healthyPct.toFixed(1)}%</strong>.
          </div>
        </div>
        <button className="btn btn-primary" onClick={() => navigate('queue')} style={{ position: 'relative', zIndex: 2 }}>
          <ClipboardList size={16} /> Review Exception Queue
        </button>
      </div>

      {/* Vision UI KPI Stat Cards Row */}
      <div className="kpi-row">
        <div className="kpi-card-vision">
          <div className="kpi-content-left">
            <span className="kpi-label-vision">Total Inventory Scope</span>
            <div className="kpi-value-vision">
              {fmtMoney(totalInventoryValue)}
              <span className="kpi-tag-vision kpi-tag-positive">+8.4%</span>
            </div>
          </div>
          <div className="kpi-icon-capsule">
            <ClipboardList size={20} />
          </div>
        </div>

        <div className="kpi-card-vision">
          <div className="kpi-content-left">
            <span className="kpi-label-vision">Healthy Inventory</span>
            <div className="kpi-value-vision">
              {fmtMoney(healthyValue)}
              <span className="kpi-tag-vision kpi-tag-positive">+55%</span>
            </div>
          </div>
          <div className="kpi-icon-capsule" style={{ background: 'linear-gradient(135deg, #05CD99, #27D9D2)' }}>
            <CheckCircle2 size={20} />
          </div>
        </div>

        <div className="kpi-card-vision">
          <div className="kpi-content-left">
            <span className="kpi-label-vision">At Risk Stock</span>
            <div className="kpi-value-vision">
              {fmtMoney(atRiskValue)}
              <span className="kpi-tag-vision kpi-tag-negative">-14.2%</span>
            </div>
          </div>
          <div className="kpi-icon-capsule" style={{ background: 'linear-gradient(135deg, #FF5E62, #FFB547)' }}>
            <ShieldAlert size={20} />
          </div>
        </div>

        <div className="kpi-card-vision">
          <div className="kpi-content-left">
            <span className="kpi-label-vision">Overdue Alerts</span>
            <div className="kpi-value-vision">
              {fmtNum(overdueCount)}
              <span className="kpi-tag-vision kpi-tag-negative">Action Needed</span>
            </div>
          </div>
          <div className="kpi-icon-capsule" style={{ background: 'linear-gradient(135deg, #0756D9, #008CFF)' }}>
            <Bell size={20} />
          </div>
        </div>
      </div>

      <div className={`overview-grid ${layoutStyle === 'bento' ? 'bento-grid' : ''}`}>
        <div className="panel overview-block">
          <div className="panel-title">
            <span>High-Priority Exception Queue</span>
            <span className="subtle">Snowflake Prioritised</span>
          </div>

          <div className="attention-stack">
            {topExceptions.map((exc) => (
              <button key={exc.id} className="attention-item" onClick={() => openDrawer(exc.id)}>
                <div className="attention-main">
                  <div>
                    <div className="mono" style={{ fontWeight: 700, color: '#FFF' }}>{exc.sku}</div>
                    <div className="subtle" style={{ fontSize: '12px', marginTop: '2px', color: '#A3AED0' }}>{exc.desc}</div>
                  </div>
                  <span className={`badge ${exc.age_band === 'Terminal' ? 'badge-terminal' : exc.age_band === 'Aged' ? 'badge-aged' : 'badge-watch'}`}>{exc.age_band}</span>
                </div>
                <div className="attention-meta">
                  <span style={{ color: '#707EAE' }}>{exc.operating_model}</span>
                  <span style={{ color: '#707EAE' }}>{exc.age_days}d</span>
                  <span style={{ color: '#05CD99', fontWeight: 600 }}>{fmtMoney(exc.inv_value)}</span>
                </div>
                <div className="attention-footer">
                  <strong style={{ fontSize: '12px', color: '#18C8FF' }}>{exc.recommended_action}</strong>
                  <span className="subtle" style={{ color: '#8F9BBA' }}>{exc.review_status}</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="panel overview-block">
          <div className="panel-title">
            <span>Inventory Health Index</span>
            <span className="subtle">Target Gauge</span>
          </div>
          {renderRingGauge(healthyPct)}
          <div className="health-stack" style={{ marginTop: '12px' }}>
            {riskBreakdown.map((item) => {
              const pct = totalInventoryValue ? (item.value / totalInventoryValue) * 100 : 0;
              return (
                <div key={item.label} className="health-row">
                  <div className="health-row-label" style={{ color: '#A3AED0' }}>
                    <span className="badge-dot" style={{ background: item.color, width: '8px', height: '8px' }}></span>
                    {item.label}
                  </div>
                  <div className="health-row-track" style={{ background: 'rgba(255, 255, 255, 0.08)' }}>
                    <div className="health-row-fill" style={{ width: `${pct}%`, background: item.color }} />
                  </div>
                  <div className="health-row-value" style={{ color: '#FFF' }}>{pct.toFixed(1)}%</div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="panel overview-block wide-block">
          <div className="panel-title">
            <span>Operating Model Distribution</span>
            <span className="subtle">At-risk share by model</span>
          </div>
          <div className="om-list">
            {omSnapshot.map((om) => (
              <div key={om.label} className="om-row">
                <div className="om-label" style={{ color: '#A3AED0' }}>{om.label}</div>
                <div className="om-track" style={{ background: 'rgba(255, 255, 255, 0.08)' }}>
                  <div className="om-fill" style={{ width: `${Math.min(100, om.share)}%`, background: om.share > 50 ? BAND_COLOR.Terminal : BAND_COLOR.Aged }} />
                </div>
                <div className="om-value" style={{ color: '#FFF' }}>{om.share.toFixed(0)}%</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="panel action-panel">
        <div className="panel-title">
          <span>Quick Actions</span>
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
