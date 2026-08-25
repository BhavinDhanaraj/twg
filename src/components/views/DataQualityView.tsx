import React from 'react';
import { useApp } from '../../context/AppContext';
import { EmptyState } from '../common/EmptyState';
import { ShieldAlert, AlertTriangle } from 'lucide-react';

export const DataQualityView: React.FC = () => {
  const { exceptions } = useApp();

  const dqRows = exceptions.filter((e) => e.dq_issue);
  const reasonCounts: Record<string, number> = {};
  dqRows.forEach((r) => {
    const reason = r.dq_reason || 'Unknown Data Issue';
    reasonCounts[reason] = (reasonCounts[reason] || 0) + 1;
  });

  const barItems = Object.entries(reasonCounts)
    .sort((a, b) => b[1] - a[1])
    .map(([reason, count]) => ({ label: reason, value: count, color: '#64748B' }));

  const maxVal = Math.max(...barItems.map((b) => b.value), 1);

  return (
    <div>
      <div className="kpi-row">
        <div className="kpi-card">
          <div className="kpi-label">Total Data Issue Records</div>
          <div className="kpi-value" style={{ color: '#64748B' }}>
            {dqRows.length.toLocaleString()}
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">% of Total Population</div>
          <div className="kpi-value">
            {((dqRows.length / exceptions.length) * 100).toFixed(1)}
            <span className="kpi-sub">%</span>
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Distinct Issue Types</div>
          <div className="kpi-value">{Object.keys(reasonCounts).length}</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
        <div className="panel" style={{ marginBottom: 0 }}>
          <div className="panel-title">
            <span>Records by Data Issue Reason</span>
          </div>
          {barItems.map((item) => (
            <div
              key={item.label}
              style={{ display: 'flex', alignItems: 'center', marginBottom: '10px', fontSize: '12.5px' }}
            >
              <div
                style={{
                  width: '180px',
                  flexShrink: 0,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  fontWeight: 500
                }}
                title={item.label}
              >
                {item.label}
              </div>
              <div
                style={{
                  flex: 1,
                  background: '#F1F5F9',
                  height: '16px',
                  borderRadius: '4px',
                  overflow: 'hidden',
                  margin: '0 8px'
                }}
              >
                <div
                  style={{
                    height: '100%',
                    width: `${(item.value / maxVal * 100).toFixed(1)}%`,
                    background: item.color,
                    borderRadius: '4px'
                  }}
                ></div>
              </div>
              <div style={{ width: '60px', flexShrink: 0, textAlign: 'right', color: '#64748B', fontWeight: 600 }}>
                {item.value}
              </div>
            </div>
          ))}
        </div>

        <div className="panel" style={{ marginBottom: 0, background: '#FEF9C3', border: '1px solid #FDE047', boxShadow: 'none' }}>
          <div className="panel-title">
            <span style={{ color: '#854D0E', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <AlertTriangle size={18} color="#854D0E" /> Governance & Quarantine Rule
            </span>
          </div>
          <p style={{ fontSize: '13px', color: '#713F12', lineHeight: 1.6, margin: 0 }}>
            Records here failed classification due to missing Product Key, Operating Model, Age/Days, Units, or unmatched ageing-threshold row (BR-008). They are <b>quarantined</b> and never merged into the Exception Queue, ensuring no record is silently dropped or mis-scored.
          </p>
        </div>
      </div>

      <div className="panel">
        <div className="panel-title">
          <span>Quarantined Records Queue</span>
          <span className="subtle">Sticky Headers &middot; Audit Transparency</span>
        </div>

        {dqRows.length > 0 ? (
          <div className="table-wrap">
            <table className="dtable">
              <thead>
                <tr>
                  <th>SKU</th>
                  <th>Description</th>
                  <th>Category</th>
                  <th>Operating Model</th>
                  <th>Age (Days)</th>
                  <th>Units</th>
                  <th>Quarantine Reason</th>
                </tr>
              </thead>
              <tbody>
                {dqRows.map((r) => (
                  <tr key={r.id}>
                    <td className="mono" style={{ fontWeight: 600 }}>{r.sku}</td>
                    <td>{r.desc}</td>
                    <td>{r.category}</td>
                    <td>{r.operating_model}</td>
                    <td>{r.age_days}</td>
                    <td>{r.units.toLocaleString()}</td>
                    <td>
                      <span className="badge badge-dataissue" style={{ color: '#E63946', background: '#FEE2E2' }}>
                        {r.dq_reason}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState title="No quarantined records" message="All dataset records passed validation rules." />
        )}

        <div className="table-footer">Showing all {dqRows.length} quarantined records</div>
      </div>
    </div>
  );
};
