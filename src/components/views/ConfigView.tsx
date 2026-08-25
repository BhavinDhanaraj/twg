import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { SlidersHorizontal, Info } from 'lucide-react';

export const ConfigView: React.FC = () => {
  const { dimAgeBand } = useApp();
  const operatingModels = Array.from(new Set(dimAgeBand.map((d) => d.operating_model)));

  const [activeTab, setActiveTab] = useState<string>(operatingModels[0] || 'Continuity');

  const getBandBadgeClass = (b: string) => {
    switch (b) {
      case 'Terminal': return 'badge-terminal';
      case 'Aged': return 'badge-aged';
      case 'Watch': return 'badge-watch';
      case 'Healthy': return 'badge-healthy';
      default: return 'badge-dataissue';
    }
  };

  const getBandColor = (b: string) => {
    switch (b) {
      case 'Terminal': return '#E63946';
      case 'Aged': return '#F4A261';
      case 'Watch': return '#E7C169';
      case 'Healthy': return '#2A9D8F';
      default: return '#64748B';
    }
  };

  return (
    <div>
      <div className="panel" style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', gap: '12px', background: '#EFF6FF', boxShadow: 'none' }}>
        <Info size={20} color="#2A6FDB" style={{ flexShrink: 0 }} />
        <div style={{ fontSize: '13px', color: '#1E40AF', lineHeight: 1.5 }}>
          This interface mirrors the governed ageing threshold matrix in Snowflake. Reviewers toggle between Operating Models using the tabbed navigation below. Edits are restricted to SME/Config-owner roles via API and logged to Audit.
        </div>
      </div>

      <div className="panel">
        <div className="panel-title">
          <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <SlidersHorizontal size={18} color="#2A6FDB" />
            Operating Model Threshold Rules
          </span>
          <span className="subtle">Tabbed Interface &middot; Governed Source of Truth</span>
        </div>

        {/* Operating Model Tabs */}
        <div className="tabs-header">
          {operatingModels.map((om) => (
            <button
              key={om}
              className={`tab-btn ${activeTab === om ? 'active' : ''}`}
              onClick={() => setActiveTab(om)}
            >
              {om}
            </button>
          ))}
        </div>

        {/* Active Tab Table Content */}
        <div className="table-wrap">
          <table className="dtable">
            <thead>
              <tr>
                <th>Age Band</th>
                <th>Days Lower Bound</th>
                <th>Days Upper Bound</th>
                <th>Rule ID</th>
              </tr>
            </thead>
            <tbody>
              {dimAgeBand
                .filter((d) => d.operating_model === activeTab)
                .map((d) => (
                  <tr key={d.age_band}>
                    <td>
                      <span className={`badge ${getBandBadgeClass(d.age_band)}`}>
                        <span
                          className="badge-dot"
                          style={{ background: getBandColor(d.age_band) }}
                        ></span>
                        {d.age_band}
                      </span>
                    </td>
                    <td style={{ fontWeight: 600 }}>{d.days_lower} days</td>
                    <td>
                      {d.days_upper === null ? (
                        <i className="subtle">No upper bound (&infin;)</i>
                      ) : (
                        <span style={{ fontWeight: 600 }}>{d.days_upper} days</span>
                      )}
                    </td>
                    <td className="mono subtle">BR-00{d.days_lower + 1}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
