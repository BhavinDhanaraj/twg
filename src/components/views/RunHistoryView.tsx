import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';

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
      year: 'numeric',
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
          <span>Agent Run History</span>
          <button
            className="btn btn-primary btn-sm"
            disabled={isRunning}
            onClick={handleTrigger}
          >
            &#9654; {isRunning ? 'Running...' : 'Trigger Manual Run'}
          </button>
        </div>
        <div className="table-wrap">
          <table className="dtable">
            <thead>
              <tr>
                <th>Run ID</th>
                <th>Timestamp</th>
                <th>Trigger</th>
                <th>Status</th>
                <th>Records Processed</th>
                <th>Exceptions Generated</th>
                <th>Data Issues</th>
                <th>Duration</th>
              </tr>
            </thead>
            <tbody>
              {runHistory
                .slice()
                .reverse()
                .map((r) => (
                  <tr key={r.run_id}>
                    <td className="mono">{r.run_id}</td>
                    <td className="subtle">{fmtDateTime(r.timestamp)}</td>
                    <td>{r.trigger}</td>
                    <td>
                      <span className="badge badge-healthy">{r.status}</span>
                    </td>
                    <td>{r.records_processed.toLocaleString()}</td>
                    <td>{r.exceptions_generated.toLocaleString()}</td>
                    <td>
                      {r.data_issues > 10 ? (
                        <span style={{ color: '#B3212C', fontWeight: 700 }}>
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
          Scheduler service (Node cron / Azure Function) triggers the Snowflake agent run on a weekly cadence, with manual trigger available on demand.
        </div>
      </div>
    </div>
  );
};
