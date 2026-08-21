import React from 'react';
import { useApp } from '../../context/AppContext';

export const ConfigView: React.FC = () => {
  const { dimAgeBand } = useApp();

  const operatingModels = Array.from(new Set(dimAgeBand.map((d) => d.operating_model)));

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
      case 'Terminal': return '#FF9F1C';
      case 'Aged': return '#E63946';
      case 'Watch': return '#D9A400';
      case 'Healthy': return '#2E9E5B';
      default: return '#8A8886';
    }
  };

  return (
    <div>
      <div className="config-note">
        This table mirrors the ageing threshold configuration in Snowflake &mdash; the governed, versioned source of truth by Operating Model. In the custom platform, this Config Console is editable only by the SME/Config-owner role via the backend API, with every change captured in the Audit Log.
      </div>

      {operatingModels.map((om) => (
        <div key={om} className="panel">
          <div className="panel-title">
            <span>{om}</span>
          </div>
          <div className="table-wrap">
            <table className="dtable">
              <thead>
                <tr>
                  <th>Age Band</th>
                  <th>Days Lower</th>
                  <th>Days Upper</th>
                </tr>
              </thead>
              <tbody>
                {dimAgeBand
                  .filter((d) => d.operating_model === om)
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
                      <td>{d.days_lower}</td>
                      <td>
                        {d.days_upper === null ? (
                          <i>no upper bound</i>
                        ) : (
                          d.days_upper
                        )}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      ))}
    </div>
  );
};
