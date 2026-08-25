import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { NavKey } from '../../types';
import { Search, Clock, User, ChevronDown, Check } from 'lucide-react';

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
  const { activeNav, runHistory, queueFilter, setQueueFilter, navigate, theme, setTheme, layoutStyle, setLayoutStyle } = useApp();
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const titleInfo = PAGE_TITLES[activeNav] || ['Overview', 'Your single custom platform'];

  const lastRun = runHistory.length ? runHistory[runHistory.length - 1] : null;
  const lastRunStr = lastRun
    ? new Date(lastRun.timestamp).toLocaleString('en-NZ', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    : '-';

  const handleSearchChange = (val: string) => {
    setQueueFilter('search', val);
    if (activeNav !== 'queue' && val.trim() !== '') {
      navigate('queue');
    }
  };

  const searchInputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div className="topbar">
      <div>
        <div className="topbar-breadcrumb">
          <span className="topbar-breadcrumb-link">Pages</span>
          <span>/</span>
          <span className="topbar-breadcrumb-active">{titleInfo[0]}</span>
        </div>
        <div className="topbar-title">{titleInfo[0]}</div>
        <div className="topbar-sub">{titleInfo[1]}</div>
      </div>

      <div className="topbar-actions">
        {/* Variation & Layout Toggles */}
        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            type="button"
            className="meta-tag"
            style={{
              cursor: 'pointer',
              background: theme === 'emerald' ? 'rgba(0, 245, 160, 0.2)' : 'var(--surface-input)',
              borderColor: theme === 'emerald' ? 'var(--status-healthy)' : 'var(--border-subtle)',
              color: theme === 'emerald' ? 'var(--status-healthy)' : 'var(--text-secondary)'
            }}
            onClick={() => setTheme(theme === 'navy' ? 'emerald' : 'navy')}
            title="Toggle Green Emerald Variation"
          >
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: theme === 'emerald' ? '#00F5A0' : '#008CFF' }}></span>
            <span>{theme === 'navy' ? 'Navy Blue' : 'Emerald Green'}</span>
          </button>

          {activeNav === 'overview' && (
            <button
              type="button"
              className="meta-tag"
              style={{
                cursor: 'pointer',
                background: layoutStyle === 'bento' ? 'rgba(24, 200, 255, 0.2)' : 'var(--surface-input)',
                borderColor: layoutStyle === 'bento' ? 'var(--accent-cyan)' : 'var(--border-subtle)',
                color: layoutStyle === 'bento' ? 'var(--accent-cyan)' : 'var(--text-secondary)'
              }}
              onClick={() => setLayoutStyle(layoutStyle === 'standard' ? 'bento' : 'standard')}
              title="Toggle Layout Variation"
            >
              <span>{layoutStyle === 'standard' ? 'Grid Layout' : 'Asymmetric Bento'}</span>
            </button>
          )}
        </div>

        <div className="sku-search-wrap">
          <Search size={15} className="search-icon" />
          <input
            ref={searchInputRef}
            type="text"
            className="sku-search-input"
            placeholder="Global SKU Search... (Ctrl+K)"
            value={queueFilter.search || ''}
            onChange={(e) => handleSearchChange(e.target.value)}
          />
          <kbd className="search-shortcut-kbd">⌘K</kbd>
        </div>

        <div className="meta-tag">
          <Clock size={13} />
          <span>Last Run: {lastRunStr}</span>
        </div>

        <div style={{ position: 'relative' }}>
          <button className="user-profile-btn" onClick={() => setShowProfileMenu(!showProfileMenu)}>
            <div className="avatar">SJ</div>
            <div style={{ textAlign: 'left', display: 'none', minWidth: '100px' }}>
              <div style={{ fontSize: '12.5px', fontWeight: 600 }}>Sarah Jenkins</div>
              <div style={{ fontSize: '10px', color: '#64748B' }}>Lead Analyst</div>
            </div>
            <ChevronDown size={14} color="#64748B" />
          </button>

          {showProfileMenu && (
            <div
              className="popover-card"
              style={{
                position: 'absolute',
                top: '42px',
                right: 0,
                width: '220px',
                padding: '14px',
                zIndex: 200,
                boxShadow: '0 10px 25px rgba(0,0,0,0.1)'
              }}
              onClick={() => setShowProfileMenu(false)}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                <div className="avatar" style={{ width: '36px', height: '36px', fontSize: '14px' }}>SJ</div>
                <div>
                  <div style={{ fontSize: '13px', fontWeight: 600 }}>Sarah Jenkins</div>
                  <div style={{ fontSize: '11px', color: '#64748B' }}>Lead Inventory Analyst</div>
                </div>
              </div>
              <hr className="divider" style={{ margin: '8px 0' }} />
              <div style={{ fontSize: '12px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <div className="subtle" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span>Role Permissions</span>
                  <Check size={13} color="#2A9D8F" />
                </div>
                <div style={{ fontWeight: 500 }}>Reviewer / Approver</div>
                <div className="subtle">Operating Models: All (4/4)</div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
