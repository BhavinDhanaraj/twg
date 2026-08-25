import React from 'react';
import { useApp } from '../../context/AppContext';
import { AgeBand } from '../../types';

export const AnalyticsView: React.FC = () => {
  const { exceptions, runHistory, analyticsFilter, setAnalyticsFilter, clearAnalyticsFilters } = useApp();

  const BAND_ORDER: AgeBand[] = ['Terminal', 'Aged', 'Watch', 'Healthy'];
  const BAND_COLOR_HEX: Record<AgeBand, string> = {
    Terminal: '#E63946',
    Aged: '#F4A261',
    Watch: '#E7C169',
    Healthy: '#2A9D8F',
    'Data Issue': '#64748B'
  };

  const BAND_COLOR_RGB: Record<AgeBand, string> = {
    Terminal: '230, 57, 70',
    Aged: '244, 162, 97',
    Watch: '231, 193, 105',
    Healthy: '42, 157, 143',
    'Data Issue': '100, 116, 139'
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

  // Maximum value for heatmap opacity calculation
  let maxCellVal = 1;
  matrixRows.forEach((r) => {
    BAND_ORDER.forEach((b) => {
      if ((r.cellVals[b] || 0) > maxCellVal) {
        maxCellVal = r.cellVals[b];
      }
    });
  });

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

  // Modernized SVG Line Chart Component with Soft Linear Gradient Fill & Clean Lines
  const renderLineChart = (points: { label: string; value: number }[]) => {
    const w = 600;
    const h = 200;
    const padL = 40;
    const padR = 20;
    const padT = 20;
    const padB = 30;

    const values = points.map((p) => p.value);
    const max = Math.max(...values, 1) * 1.15;
    const min = 0;

    const xStep = (w - padL - padR) / (points.length - 1 || 1);
    const y = (v: number) => padT + (h - padT - padB) - ((v - min) / (max - min || 1)) * (h - padT - padB);

    const coords = points.map((p, i) => `${padL + i * xStep},${y(p.value).toFixed(1)}`).join(' ');
    const areaCoords = `${padL},${y(0).toFixed(1)} ${coords} ${padL + (points.length - 1) * xStep},${y(0).toFixed(1)}`;

    return (
      <svg width="100%" viewBox={`0 0 ${w} ${h}`} style={{ maxWidth: '100%', height: 'auto' }}>
        <defs>
          <linearGradient id="chartAreaGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#008CFF" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#18C8FF" stopOpacity="0.0" />
          </linearGradient>
        </defs>

        {/* Minimal baseline */}
        <line x1={padL} y1={y(0).toFixed(1)} x2={w - padR} y2={y(0).toFixed(1)} stroke="rgba(255, 255, 255, 0.08)" strokeWidth="1" />

        {/* Soft Linear Gradient Fill under line */}
        <polygon points={areaCoords} fill="url(#chartAreaGradient)" />

        {/* Main Smooth Line */}
        <polyline points={coords} fill="none" stroke="#008CFF" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" style={{ filter: 'drop-shadow(0 0 8px rgba(0, 140, 255, 0.5))' }} />

        {/* Data Circles */}
        {points.map((p, i) => (
          <circle
            key={i}
            cx={padL + i * xStep}
            cy={y(p.value).toFixed(1)}
            r="4.5"
            fill="#020B24"
            stroke="#18C8FF"
            strokeWidth="2.5"
          />
        ))}

        {/* X Axis Labels */}
        {points.map((p, i) => (
          <text
            key={i}
            x={padL + i * xStep}
            y={h - 8}
            fontSize="10"
            textAnchor="middle"
            fill="#A3AED0"
            fontWeight="600"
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
        style={{ display: 'flex', alignItems: 'center', marginBottom: '10px', fontSize: '12.5px' }}
      >
        <div
          style={{
            width: '160px',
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
            margin: '0 10px'
          }}
        >
          <div
            style={{
              height: '100%',
              width: `${(item.value / max * 100).toFixed(1)}%`,
              background: item.color || '#2A6FDB',
              borderRadius: '4px',
              transition: 'width 0.4s ease'
            }}
          ></div>
        </div>
        <div style={{ width: '65px', flexShrink: 0, textAlign: 'right', color: '#64748B', fontWeight: 600 }}>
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
            <option value="">All Operating Models</option>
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
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <button className="btn btn-sm" onClick={clearAnalyticsFilters}>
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
          <div className="kpi-value" style={{ color: BAND_COLOR_HEX['Terminal'] }}>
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
          <span className="subtle">Linear Gradient Fill &middot; Clean Grid</span>
        </div>
        {renderLineChart(trendPts)}
      </div>

      <div className="panel">
        <div className="panel-title">
          <span>Value by Category &times; Age Band</span>
          <span className="subtle">Heatmap Cell Opacity (Higher value = 15% Opacity Tint)</span>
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
                  <td className="rowlabel" style={{ fontWeight: 600 }}>{r.cat}</td>
                  {BAND_ORDER.map((band) => {
                    const v = r.cellVals[band] || 0;
                    // Apply conditional 15% opacity background tint based on value ratio
                    const opacityRatio = v > 0 ? 0.05 + (v / maxCellVal) * 0.15 : 0;
                    const rgb = BAND_COLOR_RGB[band];
                    const textColor = v > 0 ? BAND_COLOR_HEX[band] : '#94A3B8';

                    return (
                      <td
                        key={band}
                        style={{
                          textAlign: 'right',
                          backgroundColor: v > 0 ? `rgba(${rgb}, ${opacityRatio.toFixed(2)})` : 'transparent',
                          color: textColor,
                          fontWeight: v > 0 ? 600 : 400
                        }}
                      >
                        {v > 0 ? fmtMoney(v) : '-'}
                      </td>
                    );
                  })}
                  <td style={{ textAlign: 'right', fontWeight: 600 }}>{fmtMoney(r.rowTotal)}</td>
                </tr>
              ))}
              <tr className="total-row" style={{ background: '#F8FAFC', fontWeight: 700 }}>
                <td className="rowlabel">Total</td>
                {BAND_ORDER.map((band) => (
                  <td key={band} style={{ textAlign: 'right' }}>
                    {fmtMoney(
                      rows
                        .filter((r) => r.age_band === band)
                        .reduce((s, r) => s + r.inv_value, 0)
                    )}
                  </td>
                ))}
                <td style={{ textAlign: 'right' }}>{fmtMoney(grandTotal)}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
        <div className="panel">
          <div className="panel-title">
            <span>Top At-Risk Categories</span>
          </div>
          {renderHBarChart(
            catRisk.map((c) => ({ label: c.label, value: c.value, color: BAND_COLOR_HEX['Aged'] })),
            (v) => v.toFixed(1) + '%'
          )}
        </div>
        <div className="panel">
          <div className="panel-title">
            <span>At-Risk Value % by Operating Model</span>
          </div>
          {renderHBarChart(
            omRisk.map((c) => ({ label: c.label, value: c.value, color: BAND_COLOR_HEX['Terminal'] })),
            (v) => v.toFixed(1) + '%'
          )}
        </div>
      </div>
    </div>
  );
};
