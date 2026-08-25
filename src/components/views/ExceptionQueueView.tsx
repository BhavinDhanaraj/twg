import React, { useEffect, useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { AgeBand } from '../../types';
import { EmptyState } from '../common/EmptyState';
import {
  Eye,
  Send,
  CheckSquare,
  Square,
  CheckCircle,
  Edit3,
  XCircle,
  SlidersHorizontal,
  ArrowUpDown
} from 'lucide-react';

export const ExceptionQueueView: React.FC = () => {
  const {
    exceptions,
    notifications,
    auditLog,
    queueFilter,
    setQueueFilter,
    clearQueueFilters,
    openDrawer,
    sendNotification,
    submitDecision,
    resendNotification
  } = useApp();

  const BAND_ORDER: AgeBand[] = ['Terminal', 'Aged', 'Watch', 'Healthy'];
  const BAND_COLOR: Record<AgeBand, string> = {
    Terminal: '#E63946',
    Aged: '#F4A261',
    Watch: '#E7C169',
    Healthy: '#2A9D8F',
    'Data Issue': '#64748B'
  };

  const { om, band, status, search } = queueFilter;
  const valid = exceptions.filter((e) => !e.dq_issue);
  const operatingModels = Array.from(new Set(valid.map((e) => e.operating_model))).sort();

  const filtered = useMemo(
    () =>
      valid
        .filter((e) => {
          if (om && e.operating_model !== om) return false;
          if (band && e.age_band !== band) return false;
          if (status && e.review_status !== status) return false;
          if (search && !`${e.sku} ${e.desc} ${e.category}`.toLowerCase().includes(search.toLowerCase())) {
            return false;
          }
          return true;
        })
        .sort((a, b) => a.priority_rank - b.priority_rank),
    [valid, om, band, status, search]
  );

  const [selectedBatchIds, setSelectedBatchIds] = useState<string[]>([]);
  const activeFilterCount = [om, band, status, search].filter(Boolean).length;

  const byBand: Record<string, number> = {};
  BAND_ORDER.forEach((b) => {
    byBand[b] = filtered.filter((e) => e.age_band === b).length;
  });

  const pendingCount = filtered.filter((e) => e.review_status === 'Pending').length;
  const notNotified = filtered.filter((e) => e.review_status === 'Pending' && !notifications.some((n) => n.exception_id === e.id)).length;
  const atRiskValue = filtered.filter((e) => e.age_band === 'Aged' || e.age_band === 'Terminal').reduce((sum, e) => sum + e.inv_value, 0);

  const latestNotif = (excId: string) => {
    const list = notifications.filter((n) => n.exception_id === excId);
    return list.length ? [...list].sort((a, b) => new Date(b.sent_time).getTime() - new Date(a.sent_time).getTime())[0] : null;
  };

  const fmtMoney = (v: number) => {
    if (v >= 1000000) return '$' + (v / 1000000).toFixed(2) + 'M';
    if (v >= 1000) return '$' + (v / 1000).toFixed(1) + 'K';
    return '$' + Math.round(v).toLocaleString();
  };

  const fmtNum = (v: number) => Number(v).toLocaleString();

  const getBandBadgeClass = (b: string) => {
    switch (b) {
      case 'Terminal': return 'badge-terminal';
      case 'Aged': return 'badge-aged';
      case 'Watch': return 'badge-watch';
      case 'Healthy': return 'badge-healthy';
      default: return 'badge-dataissue';
    }
  };

  const getStatusBadgeClass = (s: string) => {
    switch (s) {
      case 'Accepted': return 'badge-accepted';
      case 'Modified': return 'badge-modified';
      case 'Rejected': return 'badge-rejected';
      case 'Pending': return 'badge-pending';
      default: return 'badge-closed';
    }
  };

  const toggleSelectAll = () => {
    if (selectedBatchIds.length === filtered.length) {
      setSelectedBatchIds([]);
    } else {
      setSelectedBatchIds(filtered.map((e) => e.id));
    }
  };

  const toggleBatchSelect = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedBatchIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleBatchAction = (action: 'Accept' | 'Acknowledge') => {
    selectedBatchIds.forEach((id) => {
      if (action === 'Accept') {
        submitDecision(id, 'Accepted', 'Batch accepted by reviewer');
      } else {
        const notif = latestNotif(id);
        if (notif) resendNotification(notif.id);
        else sendNotification(id);
      }
    });
    setSelectedBatchIds([]);
  };

  return (
    <div>
      {/* Filter Bar with Baseline Alignment */}
      <div className="filter-bar">
        <div className="filter-group">
          <div className="filter-label">Operating Model</div>
          <select className="filter-select" value={om} onChange={(e) => setQueueFilter('om', e.target.value)}>
            <option value="">All Operating Models</option>
            {operatingModels.map((o) => <option key={o} value={o}>{o}</option>)}
          </select>
        </div>
        <div className="filter-group">
          <div className="filter-label">Age Band</div>
          <select className="filter-select" value={band} onChange={(e) => setQueueFilter('band', e.target.value)}>
            <option value="">All Age Bands</option>
            {BAND_ORDER.map((b) => <option key={b} value={b}>{b}</option>)}
          </select>
        </div>
        <div className="filter-group">
          <div className="filter-label">Review Status</div>
          <select className="filter-select" value={status} onChange={(e) => setQueueFilter('status', e.target.value)}>
            <option value="">All Statuses</option>
            {['Pending', 'Accepted', 'Modified', 'Rejected', 'Closed'].map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <div className="filter-group" style={{ flex: 1, minWidth: '200px' }}>
          <div className="filter-label">Search SKU / Description</div>
          <input
            type="text"
            className="filter-input search-input"
            placeholder="Search SKU, description, category..."
            value={search}
            onChange={(e) => setQueueFilter('search', e.target.value)}
          />
        </div>
        <button
          className={`btn ${activeFilterCount > 0 ? 'btn-danger' : ''}`}
          style={{ height: '36px', alignSelf: 'flex-end' }}
          onClick={clearQueueFilters}
        >
          {activeFilterCount > 0 ? `Clear (${activeFilterCount})` : 'Clear filters'}
        </button>
      </div>

      {/* KPI Cards Row */}
      <div className="kpi-row">
        <div className="kpi-card">
          <div className="kpi-label">Total Exceptions</div>
          <div className="kpi-value">{fmtNum(filtered.length)}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Terminal</div>
          <div className="kpi-value" style={{ color: BAND_COLOR['Terminal'] }}>{fmtNum(byBand['Terminal'] || 0)}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Aged</div>
          <div className="kpi-value" style={{ color: BAND_COLOR['Aged'] }}>{fmtNum(byBand['Aged'] || 0)}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Pending Review</div>
          <div className="kpi-value">{fmtNum(pendingCount)}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Awaiting Alert</div>
          <div className="kpi-value" style={{ color: notNotified > 0 ? BAND_COLOR['Terminal'] : '' }}>{fmtNum(notNotified)}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">At-Risk Value</div>
          <div className="kpi-value">{fmtMoney(atRiskValue)}</div>
        </div>
      </div>

      {/* Batch Action Toolbar */}
      {selectedBatchIds.length > 0 && (
        <div className="batch-toolbar">
          <div className="batch-info">
            <strong>{selectedBatchIds.length}</strong> items selected
          </div>
          <div className="batch-actions">
            <button className="btn btn-success btn-sm" onClick={() => handleBatchAction('Accept')}>
              <CheckCircle size={14} /> Batch Accept
            </button>
            <button className="btn btn-primary btn-sm" onClick={() => handleBatchAction('Acknowledge')}>
              <Send size={14} /> Batch Alert
            </button>
            <button className="btn btn-sm" onClick={() => setSelectedBatchIds([])}>
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Full-Width Exception Data Table with Perfect Alignment */}
      <div className="panel" style={{ padding: '20px' }}>
        <div className="panel-title">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <SlidersHorizontal size={18} color="#2A6FDB" />
            <span>Exception Queue Table</span>
          </div>
          <span className="subtle">Click any row to open slide-out Master-Detail drawer</span>
        </div>

        {filtered.length > 0 ? (
          <div className="table-wrap">
            <table className="dtable">
              <thead>
                <tr>
                  <th className="chk-col" style={{ width: '40px' }}>
                    <button className="btn btn-icon btn-sm" onClick={toggleSelectAll}>
                      {selectedBatchIds.length === filtered.length && filtered.length > 0 ? (
                        <CheckSquare size={16} color="#2A6FDB" />
                      ) : (
                        <Square size={16} />
                      )}
                    </button>
                  </th>
                  <th style={{ width: '60px' }}>Rank</th>
                  <th style={{ width: '120px' }}>SKU</th>
                  <th>Description</th>
                  <th style={{ width: '130px' }}>Category</th>
                  <th style={{ width: '140px' }}>Operating Model</th>
                  <th style={{ width: '90px', textAlign: 'right' }}>Age</th>
                  <th style={{ width: '120px', textAlign: 'right' }}>Inv Value</th>
                  <th style={{ width: '110px' }}>Age Band</th>
                  <th style={{ width: '110px' }}>Status</th>
                  <th style={{ width: '80px', textAlign: 'center' }}>Inspect</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((exc) => {
                  const isBatchSelected = selectedBatchIds.includes(exc.id);
                  return (
                    <tr
                      key={exc.id}
                      className={isBatchSelected ? 'selected-row' : ''}
                      style={{ cursor: 'pointer' }}
                      onClick={() => openDrawer(exc.id)}
                    >
                      <td className="chk-col" onClick={(e) => toggleBatchSelect(exc.id, e)}>
                        <span style={{ cursor: 'pointer', display: 'flex', justifyContent: 'center' }}>
                          {isBatchSelected ? <CheckSquare size={15} color="#2A6FDB" /> : <Square size={15} color="#94A3B8" />}
                        </span>
                      </td>
                      <td className="mono subtle" style={{ fontWeight: 600 }}>#{exc.priority_rank}</td>
                      <td className="mono action-link" style={{ fontWeight: 600 }}>{exc.sku}</td>
                      <td style={{ fontWeight: 500 }}>{exc.desc}</td>
                      <td style={{ color: '#64748B' }}>{exc.category}</td>
                      <td>{exc.operating_model}</td>
                      <td style={{ textAlign: 'right', fontWeight: 600 }}>{exc.age_days}d</td>
                      <td style={{ textAlign: 'right', fontWeight: 700, color: '#0F172A' }}>{fmtMoney(exc.inv_value)}</td>
                      <td>
                        <span className={`badge ${getBandBadgeClass(exc.age_band)}`}>{exc.age_band}</span>
                      </td>
                      <td>
                        <span className={`badge ${getStatusBadgeClass(exc.review_status)}`}>{exc.review_status}</span>
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        <button
                          className="btn btn-icon btn-sm tooltip-wrap"
                          data-tooltip="Slide Out Drawer"
                          onClick={(e) => {
                            e.stopPropagation();
                            openDrawer(exc.id);
                          }}
                        >
                          <Eye size={15} color="#2A6FDB" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState title="No matching exceptions" message="Try adjusting filter selections or search terms." />
        )}

        <div className="table-footer">
          Showing {filtered.length} of {valid.length} prioritised stock ageing exceptions
        </div>
      </div>
    </div>
  );
};
