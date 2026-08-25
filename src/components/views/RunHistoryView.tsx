import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Play, RotateCcw } from 'lucide-react';

export const RunHistoryView: React.FC = () => {
  const { runHistory, triggerManualRun } = useApp();
  const [isRunning, setIsRunning] = useState(false);

  const handleTrigger = () => {
    setIsRunning(true);
    setTimeout(() => {
      triggerManualRun();
      setIsRunning(false);
    }, 1200);
  };

  const fmtDateTime = (iso: string) => {
    if (!iso) return '-';
    return new Date(iso).toLocaleString('en-NZ', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div>
      <div className="panel">
        <div className="panel-title">
          <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <RotateCcw size={18} color="#2A6FDB" /> Agent Pipeline Execution History
          </span>
          <button
            className="btn btn-primary btn-sm"
            disabled={isRunning}
            onClick={handleTrigger}
          >
            <Play size={13} fill="#FFF" /> {isRunning ? 'Executing Agent...' : 'Trigger Manual Pipeline Run'}
          </button>
        </div>

        <div className="table-wrap">
          <table className="dtable">
            <thead>
              <tr>
                <th>Run ID</th>
                <th>Timestamp</th>
                <th>Trigger Source</th>
                <th>Status</th>
                <th>Records Processed</th>
                <th>Exceptions Generated</th>
                <th>Data Issues</th>
                <th>Execution Time</th>
              </tr>
            </thead>
            <tbody>
              {runHistory
                .slice()
                .reverse()
                .map((r) => (
                  <tr key={r.run_id}>
                    <td className="mono" style={{ fontWeight: 600 }}>{r.run_id}</td>
                    <td className="subtle">{fmtDateTime(r.timestamp)}</td>
                    <td>
                      <span className="chip" style={{ background: '#F1F5F9', color: '#334155' }}>
                        {r.trigger}
                      </span>
                    </td>
                    <td>
                      <span className="badge badge-healthy">{r.status}</span>
                    </td>
                    <td>{r.records_processed.toLocaleString()}</td>
                    <td style={{ fontWeight: 600 }}>{r.exceptions_generated.toLocaleString()}</td>
                    <td>
                      {r.data_issues > 10 ? (
                        <span style={{ color: '#E63946', fontWeight: 700 }}>
                          {r.data_issues}
                        </span>
                      ) : (
                        r.data_issues
                      )}
                    </td>
                    <td className="subtle">{r.duration_sec}s</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>

        <div className="table-footer">
          Automated Snowflake agent runs trigger on a weekly cadence with manual override options.
        </div>
      </div>
    </div>
  );
};
