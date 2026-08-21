import React from 'react';
import { useApp } from '../../context/AppContext';
import { AgeBand } from '../../types';

export const AnalyticsView: React.FC = () => {
  const { exceptions, runHistory, analyticsFilter, setAnalyticsFilter, clearAnalyticsFilters } = useApp();

  const BAND_ORDER: AgeBand[] = ['Terminal', 'Aged', 'Watch', 'Healthy'];
  const BAND_COLOR: Record<AgeBand, string> = {
    Terminal: '#FF9F1C',
    Aged: '#E63946',
    Watch: '#D9A400',
    Healthy: '#2E9E5B',
    'Data Issue': '#8A8886'
  };

  const { om, category } = analyticsFilter;
  const valid = exceptions.filter((e) => !e.dq_issue);

  const operatingModels = Array.from(new Set(valid.map((e) => e.operating_model))).sort();
  const categories = Array.from(new Set(valid.map((e) => e.category))).sort();

  const rows = valid.filter(
    (e) => (!om || e.operating_model === om) && (!category || e.category === category)
  );

  const totalValue = rows.reduce((s, r) => s + r.inv_value, 0);
  const atRiskValue = rows
    .filter((r) => r.age_band === 'Aged' || r.age_band === 'Terminal')
    .reduce((s, r) => s + r.inv_value, 0);
  const atRiskSkus = rows.filter((r) => r.age_band === 'Aged' || r.age_band === 'Terminal').length;
  const pctAtRisk = totalValue ? (atRiskValue / totalValue) * 100 : 0;

  const cats = category ? [category] : categories;
  const matrixRows = cats
    .map((cat) => {
      const catRows = rows.filter((r) => r.category === cat);
      const cellVals: Record<string, number> = {};
      let rowTotal = 0;
      BAND_ORDER.forEach((band) => {
        const v = catRows.filter((r) => r.age_band === band).reduce((s, r) => s + r.inv_value, 0);
        cellVals[band] = v;
        rowTotal += v;
      });
      return { cat, cellVals, rowTotal };
    })
    .filter((r) => r.rowTotal > 0)
    .sort((a, b) => b.rowTotal - a.rowTotal);

  const grandTotal = matrixRows.reduce((a, r) => a + r.rowTotal, 0);

  const catRisk = cats
    .map((cat) => {
      const catRows = rows.filter((r) => r.category === cat);
      const ct = catRows.reduce((s, r) => s + r.inv_value, 0);
      const car = catRows
        .filter((r) => r.age_band === 'Aged' || r.age_band === 'Terminal')
        .reduce((s, r) => s + r.inv_value, 0);
      return { label: cat, value: ct ? (car / ct) * 100 : 0, ct };
    })
    .filter((c) => c.ct > 0)
    .sort((a, b) => b.value - a.value)
    .slice(0, 8);

  const oms = om ? [om] : operatingModels;
  const omRisk = oms.map((o) => {
    const omRows = rows.filter((r) => r.operating_model === o);
    const ot = omRows.reduce((s, r) => s + r.inv_value, 0);
    const oar = omRows
      .filter((r) => r.age_band === 'Aged' || r.age_band === 'Terminal')
      .reduce((s, r) => s + r.inv_value, 0);
    return { label: o, value: ot ? (oar / ot) * 100 : 0 };
  });

  const trendPts = runHistory.map((r) => ({
    label: r.timestamp.slice(5, 10),
    value: r.exceptions_generated
  }));

  const fmtMoney = (v: number) => {
    if (v >= 1000000) return '$' + (v / 1000000).toFixed(2) + 'M';
    if (v >= 1000) return '$' + (v / 1000).toFixed(1) + 'K';
    return '$' + Math.round(v).toLocaleString();
  };

  const fmtNum = (v: number) => Number(v).toLocaleString();

  // SVG Line Chart Component
  const renderLineChart = (points: { label: string; value: number }[]) => {
    const w = 460;
    const h = 170;
    const padL = 40;
    const padR = 20;
    const padT = 16;
    const padB = 26;

    const values = points.map((p) => p.value);
    const max = Math.max(...values, 1) * 1.12;
    const min = Math.min(0, Math.min(...values) * 0.9);

    const xStep = (w - padL - padR) / (points.length - 1 || 1);
    const y = (v: number) => padT + (h - padT - padB) - ((v - min) / (max - min || 1)) * (h - padT - padB);

    const coords = points.map((p, i) => `${padL + i * xStep},${y(p.value).toFixed(1)}`).join(' ');
    const areaCoords = `${padL},${y(min).toFixed(1)} ${coords} ${padL + (points.length - 1) * xStep},${y(min).toFixed(1)}`;

    const gridLines = [0, 0.25, 0.5, 0.75, 1].map((f) => {
      const yy = padT + f * (h - padT - padB);
      const val = max - f * (max - min);
      return (
        <g key={f}>
          <line x1={padL} y1={yy.toFixed(1)} x2={w - padR} y2={yy.toFixed(1)} stroke="#EEE" strokeWidth="1" />
          <text x={padL - 6} y={(yy + 3).toFixed(1)} fontSize="9" fill="#9CA3AF" textAnchor="end">
            {Math.round(val)}
          </text>
        </g>
      );
    });

    return (
      <svg width="100%" viewBox={`0 0 ${w} ${h}`} style={{ maxWidth: `${w}px` }}>
        {gridLines}
        <polygon points={areaCoords} fill="#2E6FE0" opacity="0.08" />
        <polyline points={coords} fill="none" stroke="#2E6FE0" strokeWidth="2.5" />
        {points.map((p, i) => (
          <circle
            key={i}
            cx={padL + i * xStep}
            cy={y(p.value).toFixed(1)}
            r="3.5"
            fill="#2E6FE0"
          />
        ))}
        {points.map((p, i) => (
          <text
            key={i}
            x={padL + i * xStep}
            y={h - 6}
            fontSize="9"
            textAnchor="middle"
            fill="#6B7280"
          >
            {p.label}
          </text>
        ))}
      </svg>
    );
  };

  // Horizontal Bar Chart
  const renderHBarChart = (
    items: { label: string; value: number; color?: string }[],
    fmt: (v: number) => string = (v) => String(v)
  ) => {
    const max = Math.max(...items.map((i) => i.value), 1);
    return items.map((item) => (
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
              width: `${(item.value / max * 100).toFixed(1)}%`,
              background: item.color || '#2E6FE0',
              borderRadius: '3px'
            }}
          ></div>
        </div>
        <div style={{ width: '70px', flexShrink: 0, textAlign: 'right', color: '#6B7280' }}>
          {fmt(item.value)}
        </div>
      </div>
    ));
  };

  return (
    <div>
      <div className="filter-bar">
        <div className="filter-group">
          <div className="filter-label">Operating Model</div>
          <select
            className="filter-select"
            value={om}
            onChange={(e) => setAnalyticsFilter('om', e.target.value)}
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
          <div className="filter-label">Category</div>
          <select
            className="filter-select"
            value={category}
            onChange={(e) => setAnalyticsFilter('category', e.target.value)}
          >
            <option value="">All</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <button className="btn" onClick={clearAnalyticsFilters}>
          Clear filters
        </button>
      </div>

      <div className="kpi-row">
        <div className="kpi-card">
          <div className="kpi-label">Total Inventory Value</div>
          <div className="kpi-value">{fmtMoney(totalValue)}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Aged + Terminal Value</div>
          <div className="kpi-value" style={{ color: BAND_COLOR['Aged'] }}>
            {fmtMoney(atRiskValue)}
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">% of Value At Risk</div>
          <div className="kpi-value">
            {pctAtRisk.toFixed(1)}
            <span className="kpi-sub">%</span>
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">SKUs At Risk</div>
          <div className="kpi-value">{fmtNum(atRiskSkus)}</div>
        </div>
      </div>

      <div className="panel">
        <div className="panel-title">
          <span>Weekly Exception Volume Trend</span>
          <span className="subtle">Real line chart, from Run History</span>
        </div>
        {renderLineChart(trendPts)}
      </div>

      <div className="panel">
        <div className="panel-title">
          <span>Value by Category &times; Age Band</span>
        </div>
        <div className="table-wrap">
          <table className="matrix">
            <thead>
              <tr>
                <th>Category</th>
                {BAND_ORDER.map((b) => (
                  <th key={b} style={{ textAlign: 'right' }}>
                    {b}
                  </th>
                ))}
                <th style={{ textAlign: 'right' }}>Total</th>
              </tr>
            </thead>
            <tbody>
              {matrixRows.map((r) => (
                <tr key={r.cat}>
                  <td className="rowlabel">{r.cat}</td>
                  {BAND_ORDER.map((band) => {
                    const v = r.cellVals[band] || 0;
                    return (
                      <td
                        key={band}
                        style={{
                          background: v > 0 ? BAND_COLOR[band] + '22' : 'transparent',
                          color: v > 0 ? BAND_COLOR[band] : '#C8C6C4',
                          fontWeight: v > 0 ? 600 : 400
                        }}
                      >
                        {v > 0 ? fmtMoney(v) : '-'}
                      </td>
                    );
                  })}
                  <td style={{ fontWeight: 600 }}>{fmtMoney(r.rowTotal)}</td>
                </tr>
              ))}
              <tr className="total-row">
                <td className="rowlabel">Total</td>
                {BAND_ORDER.map((band) => (
                  <td key={band}>
                    {fmtMoney(
                      rows
                        .filter((r) => r.age_band === band)
                        .reduce((s, r) => s + r.inv_value, 0)
                    )}
                  </td>
                ))}
                <td>{fmtMoney(grandTotal)}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="visual-row">
        <div className="panel visual-half">
          <div className="panel-title">
            <span>Top At-Risk Categories</span>
          </div>
          {renderHBarChart(
            catRisk.map((c) => ({ label: c.label, value: c.value, color: BAND_COLOR['Aged'] })),
            (v) => v.toFixed(1) + '%'
          )}
        </div>
        <div className="panel visual-half">
          <div className="panel-title">
            <span>At-Risk Value % by Operating Model</span>
          </div>
          {renderHBarChart(
            omRisk.map((c) => ({ label: c.label, value: c.value, color: BAND_COLOR['Terminal'] })),
            (v) => v.toFixed(1) + '%'
          )}
        </div>
      </div>
    </div>
  );
};
