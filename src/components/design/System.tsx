import React from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'success' | 'danger' | 'warning' | 'ghost';
export type ButtonSize = 'sm' | 'md';

export const Button: React.FC<{
  children: React.ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  onClick?: () => void;
  disabled?: boolean;
  type?: 'button' | 'submit' | 'reset';
}> = ({ children, variant = 'secondary', size = 'md', className = '', onClick, disabled, type = 'button' }) => (
  <button
    type={type}
    className={`btn btn-${variant} btn-${size} ${className}`.trim()}
    onClick={onClick}
    disabled={disabled}
  >
    {children}
  </button>
);

export const Badge: React.FC<{ children: React.ReactNode; tone?: 'healthy' | 'watch' | 'aged' | 'terminal' | 'info' | 'neutral' | 'critical' | 'alert' | 'success' | 'danger'; className?: string }> = ({ children, tone = 'neutral', className = '' }) => (
  <span className={`badge badge-${tone} ${className}`.trim()}>{children}</span>
);

export const Status: React.FC<{ children: React.ReactNode; tone?: 'healthy' | 'watch' | 'aged' | 'terminal' | 'info' | 'neutral' | 'critical' | 'alert' | 'success' | 'danger'; className?: string }> = ({ children, tone = 'neutral', className = '' }) => (
  <span className={`status status-${tone} ${className}`.trim()}>{children}</span>
);

export const KPI: React.FC<{ label: string; value: string; hint?: string; tone?: 'default' | 'healthy' | 'warning' | 'danger' | 'info' }> = ({ label, value, hint, tone = 'default' }) => (
  <div className={`kpi-card kpi-${tone}`}>
    <div className="kpi-label">{label}</div>
    <div className="kpi-value">{value}</div>
    {hint ? <div className="kpi-hint">{hint}</div> : null}
  </div>
);

export const FilterBar: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <div className={`filter-bar ${className}`.trim()}>{children}</div>
);

export const DataTable: React.FC<{ columns: string[]; rows: React.ReactNode[][]; className?: string }> = ({ columns, rows, className = '' }) => (
  <div className={`table-wrap ${className}`.trim()}>
    <table className="dtable">
      <thead>
        <tr>
          {columns.map((column) => (
            <th key={column}>{column}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, index) => (
          <tr key={index}>{row.map((cell, cellIndex) => <td key={`${index}-${cellIndex}`}>{cell}</td>)}</tr>
        ))}
      </tbody>
    </table>
  </div>
);

export const DetailPanel: React.FC<{ title: React.ReactNode; subtitle?: React.ReactNode; children: React.ReactNode; actions?: React.ReactNode; className?: string }> = ({ title, subtitle, children, actions, className = '' }) => (
  <div className={`detail-panel ${className}`.trim()}>
    <div className="detail-panel-header">
      <div>
        <div className="detail-panel-title">{title}</div>
        {subtitle ? <div className="detail-panel-subtitle">{subtitle}</div> : null}
      </div>
      {actions ? <div className="detail-panel-actions">{actions}</div> : null}
    </div>
    <div className="detail-panel-body">{children}</div>
  </div>
);

export const Timeline: React.FC<{ items: { label: string; meta?: string; tone?: 'healthy' | 'watch' | 'aged' | 'terminal' | 'neutral' | 'info'; active?: boolean }[] }> = ({ items }) => (
  <div className="timeline">
    {items.map((item, index) => (
      <div key={`${item.label}-${index}`} className={`timeline-item ${item.active ? 'active' : ''}`}>
        <div className={`timeline-dot tone-${item.tone || 'neutral'}`}></div>
        <div className="timeline-content">
          <div className="timeline-label">{item.label}</div>
          {item.meta ? <div className="timeline-meta">{item.meta}</div> : null}
        </div>
      </div>
    ))}
  </div>
);

export { EmptyState } from '../common/EmptyState';


export const Alert: React.FC<{ children: React.ReactNode; tone?: 'info' | 'warning' | 'danger' | 'success'; title?: string }> = ({ children, tone = 'info', title }) => (
  <div className={`alert alert-${tone}`}>
    {title ? <div className="alert-title">{title}</div> : null}
    <div>{children}</div>
  </div>
);

export const Tooltip: React.FC<{ content: string; children: React.ReactNode }> = ({ content, children }) => (
  <span className="tooltip-wrap" data-tooltip={content}>
    {children}
  </span>
);

export const DoubleBezelCard: React.FC<{
  children: React.ReactNode;
  className?: string;
  innerClassName?: string;
}> = ({ children, className = '', innerClassName = '' }) => (
  <div className={`doppelrand-shell ${className}`.trim()}>
    <div className={`doppelrand-core ${innerClassName}`.trim()}>{children}</div>
  </div>
);

export const ChartContainer: React.FC<{ title: React.ReactNode; subtitle?: React.ReactNode; children: React.ReactNode; className?: string }> = ({ title, subtitle, children, className = '' }) => (
  <div className={`panel chart-container ${className}`.trim()}>
    <div className="panel-title">
      <span>{title}</span>
      {subtitle ? <span className="subtle">{subtitle}</span> : null}
    </div>
    {children}
  </div>
);
