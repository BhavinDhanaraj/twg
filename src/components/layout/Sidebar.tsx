import React from 'react';
import { useApp } from '../../context/AppContext';
import { NavKey } from '../../types';
import {
  LayoutDashboard,
  BarChart3,
  AlertTriangle,
  ClipboardList,
  Bell,
  CheckCircle2,
  FileText,
  RotateCcw,
  SlidersHorizontal
} from 'lucide-react';

interface NavGroup {
  label: string;
  items: {
    key: NavKey;
    label: string;
    icon: React.ReactNode;
  }[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    label: 'Insights',
    items: [
      { key: 'overview', label: 'Overview', icon: <LayoutDashboard size={16} /> },
      { key: 'analytics', label: 'Ageing Analytics', icon: <BarChart3 size={16} /> },
      { key: 'dataquality', label: 'Data Quality', icon: <AlertTriangle size={16} /> }
    ]
  },
  {
    label: 'Action & Workflow',
    items: [
      { key: 'queue', label: 'Exception Queue', icon: <ClipboardList size={16} /> },
      { key: 'notifications', label: 'Notifications', icon: <Bell size={16} /> },
      { key: 'ack', label: 'Acknowledgment Tracking', icon: <CheckCircle2 size={16} /> }
    ]
  },
  {
    label: 'Governance',
    items: [
      { key: 'audit', label: 'Audit Log', icon: <FileText size={16} /> },
      { key: 'runs', label: 'Run History', icon: <RotateCcw size={16} /> },
      { key: 'config', label: 'Threshold Config', icon: <SlidersHorizontal size={16} /> }
    ]
  }
];

export const Sidebar: React.FC = () => {
  const { activeNav, navigate, notifications, exceptions } = useApp();

  const notAckCount = notifications.filter((n) => n.ack_status === 'Not Acknowledged').length;
  const dqCount = exceptions.filter((e) => e.dq_issue).length;

  return (
    <div className="sidebar">
      <div className="sidebar-brand">
        <div className="sidebar-brand-title">
          TWG Exception<br />Management Platform
        </div>
        <div className="sidebar-brand-sub">Custom Build &mdash; Stock Ageing</div>
      </div>

      <div id="nav-container">
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            <div className="nav-group-label">{group.label}</div>
            {group.items.map((item) => {
              const badge =
                item.key === 'ack' && notAckCount > 0 ? (
                  <span className="nav-badge">{notAckCount}</span>
                ) : item.key === 'dataquality' && dqCount > 0 ? (
                  <span className="nav-badge" style={{ background: '#8A8886' }}>
                    {dqCount}
                  </span>
                ) : null;

              return (
                <div
                  key={item.key}
                  className={`nav-item ${activeNav === item.key ? 'active' : ''}`}
                  onClick={() => navigate(item.key)}
                >
                  <span className="nav-icon">{item.icon}</span>
                  <span>{item.label}</span>
                  {badge}
                </div>
              );
            })}
          </div>
        ))}
      </div>

      <div className="sidebar-footer">
        Single custom platform<br />
        Snowflake data + rule engine &middot; Custom API &middot; React UI<br />
        Human-in-the-loop &middot; No automated ERP/WMS writes
      </div>
    </div>
  );
};
