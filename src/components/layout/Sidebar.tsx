import React, { useState } from 'react';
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
  SlidersHorizontal,
  Info,
  X,
  Database,
  Cpu,
  ShieldCheck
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
      { key: 'overview', label: 'Overview', icon: <LayoutDashboard size={17} /> },
      { key: 'analytics', label: 'Ageing Analytics', icon: <BarChart3 size={17} /> },
      { key: 'dataquality', label: 'Data Quality', icon: <AlertTriangle size={17} /> }
    ]
  },
  {
    label: 'Action & Workflow',
    items: [
      { key: 'queue', label: 'Exception Queue', icon: <ClipboardList size={17} /> },
      { key: 'notifications', label: 'Notifications', icon: <Bell size={17} /> },
      { key: 'ack', label: 'Acknowledgment Tracking', icon: <CheckCircle2 size={17} /> }
    ]
  },
  {
    label: 'Governance',
    items: [
      { key: 'audit', label: 'Audit Log', icon: <FileText size={17} /> },
      { key: 'runs', label: 'Run History', icon: <RotateCcw size={17} /> },
      { key: 'config', label: 'Threshold Config', icon: <SlidersHorizontal size={17} /> }
    ]
  }
];

export const Sidebar: React.FC = () => {
  const { activeNav, navigate, notifications, exceptions, theme, setTheme } = useApp();
  const [showStatusModal, setShowStatusModal] = useState(false);

  const notAckCount = notifications.filter((n) => n.ack_status === 'Not Acknowledged').length;
  const dqCount = exceptions.filter((e) => e.dq_issue).length;

  return (
    <>
      <div className="sidebar">
        <div className="sidebar-brand">
          <div className="sidebar-brand-icon" style={{ background: theme === 'emerald' ? 'linear-gradient(135deg, #05CD99, #00F5A0)' : 'var(--grad-primary)' }}>S</div>
          <div style={{ flex: 1 }}>
            <div className="sidebar-brand-title">TWG EXCEPTION</div>
            <div className="sidebar-brand-sub">Stock Ageing & Governance</div>
          </div>
        </div>

        {/* Prominent Theme Selector */}
        <div style={{ padding: '0 16px 12px 16px' }}>
          <button
            type="button"
            className="btn btn-sm"
            style={{
              width: '100%',
              justifyContent: 'center',
              background: theme === 'emerald' ? 'linear-gradient(135deg, #05CD99, #00F5A0)' : 'var(--surface-elevated)',
              color: theme === 'emerald' ? '#021410' : '#FFFFFF',
              fontWeight: 700,
              boxShadow: theme === 'emerald' ? '0 0 15px rgba(0, 245, 160, 0.4)' : 'none',
              border: '1px solid var(--border-medium)'
            }}
            onClick={() => setTheme(theme === 'navy' ? 'emerald' : 'navy')}
          >
            <span>{theme === 'navy' ? '🎨 Switch to Emerald Green' : '🌌 Switch to Midnight Navy'}</span>
          </button>
        </div>

        <div id="nav-container">
          {NAV_GROUPS.map((group) => (
            <div key={group.label}>
              <div className="nav-group-label">{group.label}</div>
              {group.items.map((item) => {
                const count =
                  item.key === 'ack'
                    ? notAckCount
                    : item.key === 'dataquality'
                    ? dqCount
                    : 0;

                return (
                  <button
                    key={item.key}
                    type="button"
                    className={`nav-item ${activeNav === item.key ? 'active' : ''}`}
                    onClick={() => navigate(item.key)}
                  >
                    <span className="nav-icon-wrap">
                      {item.icon}
                      {count > 0 && <span className="nav-badge-offset">{count}</span>}
                    </span>
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          ))}
        </div>

        <div className="sidebar-footer">
          <div className="sidebar-help-card">
            <div className="sidebar-help-title">Need System Docs?</div>
            <div className="sidebar-help-sub">Snowflake Engine v2.4 Active & Graph API Online</div>
            <button className="sys-info-btn" onClick={() => setShowStatusModal(true)}>
              <Info size={14} />
              <span>SYSTEM STATUS</span>
            </button>
          </div>
        </div>
      </div>

      {showStatusModal && (
        <div className="popover-overlay" onClick={() => setShowStatusModal(false)}>
          <div className="popover-card" onClick={(e) => e.stopPropagation()}>
            <div className="panel-title" style={{ marginBottom: '14px' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Database size={18} className="action-link" />
                System Infrastructure Status
              </span>
              <button
                className="drawer-close"
                style={{ fontSize: '18px' }}
                onClick={() => setShowStatusModal(false)}
              >
                <X size={18} />
              </button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '12.5px' }}>
              <div className="info-box">
                <div style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Database size={14} color="#2A6FDB" /> Snowflake Data Engine
                </div>
                <div className="subtle" style={{ marginTop: '2px' }}>
                  Connected to TWG_PROD_WH &middot; Rule Engine v2.4 Active
                </div>
              </div>
              <div className="info-box">
                <div style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Cpu size={14} color="#2A9D8F" /> Graph API Pipeline
                </div>
                <div className="subtle" style={{ marginTop: '2px' }}>
                  Direct Teams & Email Card Dispatch &middot; Zero ERP Writes
                </div>
              </div>
              <div className="info-box">
                <div style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <ShieldCheck size={14} color="#F4A261" /> Human-in-the-Loop Governance
                </div>
                <div className="subtle" style={{ marginTop: '2px' }}>
                  All reviewer actions captured in immutable audit ledger
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
