import React from 'react';
import { useApp } from '../../context/AppContext';
import { NavKey } from '../../types';

const PAGE_TITLES: Record<NavKey, [string, string]> = {
  overview: ['Overview', 'Inventory health at a glance across every Operating Model'],
  analytics: ['Ageing Analytics', 'Trend and portfolio visibility across the ageing portfolio'],
  dataquality: ['Data Quality', 'Records quarantined by the rule engine — never silently dropped'],
  queue: ['Exception Queue', 'Prioritised stock ageing exceptions awaiting review'],
  notifications: ['Notifications', 'Every Teams/Email alert sent from the platform'],
  ack: ['Acknowledgment Tracking', 'SLA monitoring for reviewer acknowledgment of sent alerts'],
  audit: ['Audit Log', 'Full traceability of every reviewer decision'],
  runs: ['Run History', 'Agent pipeline execution history'],
  config: ['Threshold Config', 'Ageing threshold source of truth (read-only for reviewers)']
};

export const Topbar: React.FC = () => {
  const { activeNav, runHistory } = useApp();
  const titleInfo = PAGE_TITLES[activeNav] || ['Overview', 'Your single custom platform'];

  const lastRun = runHistory.length ? runHistory[runHistory.length - 1] : null;
  const lastRunStr = lastRun
    ? new Date(lastRun.timestamp).toLocaleString('en-NZ', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    : '-';

  return (
    <div className="topbar">
      <div>
        <div className="topbar-title">{titleInfo[0]}</div>
        <div className="topbar-sub">{titleInfo[1]}</div>
      </div>
      <div>
        <span className="subtle">Last run: {lastRunStr}</span>
      </div>
    </div>
  );
};
