import React from 'react';

interface SkeletonLoaderProps {
  type?: 'table' | 'cards' | 'chart' | 'details';
  rows?: number;
}

export const SkeletonLoader: React.FC<SkeletonLoaderProps> = ({ type = 'table', rows = 5 }) => {
  if (type === 'cards') {
    return (
      <div className="skeleton-grid">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="skeleton-card">
            <div className="skeleton-line skeleton-title" />
            <div className="skeleton-line skeleton-value" />
          </div>
        ))}
      </div>
    );
  }

  if (type === 'chart') {
    return (
      <div className="skeleton-chart-box">
        <div className="skeleton-line skeleton-header" />
        <div className="skeleton-chart-rect" />
      </div>
    );
  }

  return (
    <div className="skeleton-table">
      <div className="skeleton-row skeleton-header-row">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="skeleton-cell" />
        ))}
      </div>
      {[...Array(rows)].map((_, rIndex) => (
        <div key={rIndex} className="skeleton-row">
          {[...Array(6)].map((_, cIndex) => (
            <div key={cIndex} className="skeleton-cell" />
          ))}
        </div>
      ))}
    </div>
  );
};
