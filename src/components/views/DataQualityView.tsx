import React from 'react';
import { useApp } from '../../context/AppContext';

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
    .map(([reason, count]) => ({ label: reason, value: count, color: '#8A8886' }));

  const maxVal = Math.max(...barItems.map((b) => b.value), 1);

  return (
    <div>
      <div className="kpi-row">
        <div className="kpi-card">
          <div className="kpi-label">Total Data Issue Records</div>
          <div className="kpi-value" style={{ color: '#8A8886' }}>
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

      <div className="visual-row">
        <div className="panel visual-half">
          <div className="panel-title">
            <span>Records by Data Issue Reason</span>
          </div>
          {barItems.map((item) => (
            <div
              key={item.label}
              style={{ display: 'flex', alignItems: 'center', marginBottom: '9px', fontSize: '12px' }}
            >
              <div
                style={{
                  width: '170px',
                  flexShrink: 0,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap'
                }}
                title={item.label}
              >
                {item.label}
              </div>
              <div
                style={{
                  flex: 1,
                  background: '#F3F2F1',
                  height: '18px',
                  borderRadius: '3px',
                  overflow: 'hidden',
                  margin: '0 8px'
                }}
              >
                <div
                  style={{
                    height: '100%',
                    width: `${(item.value / maxVal * 100).toFixed(1)}%`,
                    background: item.color,
                    borderRadius: '3px'
                  }}
                ></div>
              </div>
              <div style={{ width: '70px', flexShrink: 0, textAlign: 'right', color: '#6B7280' }}>
                {item.value}
              </div>
            </div>
          ))}
        </div>

        <div className="panel visual-half">
          <div className="panel-title">
            <span>Note</span>
          </div>
          <p style={{ fontSize: '12.5px', color: '#605E5C', lineHeight: 1.6 }}>
            Records here failed classification due to a missing Product Key, Operating Model, Age/Days, Units, or an unmatched ageing-threshold row (BR-008). They are <b>quarantined</b> and never merged into the Exception Queue, so nothing is silently dropped or mis-scored.
          </p>
        </div>
      </div>

      <div className="panel">
        <div className="panel-title">
          <span>Quarantined Records</span>
        </div>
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
                <th>Issue Reason</th>
              </tr>
            </thead>
            <tbody>
              {dqRows.map((r) => (
                <tr key={r.id}>
                  <td className="mono">{r.sku}</td>
                  <td>{r.desc}</td>
                  <td>{r.category}</td>
                  <td>{r.operating_model}</td>
                  <td>{r.age_days}</td>
                  <td>{r.units.toLocaleString()}</td>
                  <td style={{ color: '#8A8886', fontWeight: 600 }}>{r.dq_reason}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="table-footer">Showing all {dqRows.length} quarantined records</div>
      </div>
    </div>
  );
};
