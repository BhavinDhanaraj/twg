import React from 'react';
import { useApp } from './context/AppContext';
import { Sidebar } from './components/layout/Sidebar';
import { Topbar } from './components/layout/Topbar';
import { OverviewView } from './components/views/OverviewView';
import { AnalyticsView } from './components/views/AnalyticsView';
import { DataQualityView } from './components/views/DataQualityView';
import { ExceptionQueueView } from './components/views/ExceptionQueueView';
import { NotificationsView } from './components/views/NotificationsView';
import { AckTrackingView } from './components/views/AckTrackingView';
import { AuditLogView } from './components/views/AuditLogView';
import { RunHistoryView } from './components/views/RunHistoryView';
import { ConfigView } from './components/views/ConfigView';
import { ActionDrawer } from './components/common/ActionDrawer';
import { Chatbot } from './components/common/Chatbot';
import { ToastContainer } from './components/common/ToastContainer';

export const AppContent: React.FC = () => {
  const { activeNav, theme } = useApp();

  const renderActiveView = () => {
    switch (activeNav) {
      case 'overview':
        return <OverviewView />;
      case 'analytics':
        return <AnalyticsView />;
      case 'dataquality':
        return <DataQualityView />;
      case 'queue':
        return <ExceptionQueueView />;
      case 'notifications':
        return <NotificationsView />;
      case 'ack':
        return <AckTrackingView />;
      case 'audit':
        return <AuditLogView />;
      case 'runs':
        return <RunHistoryView />;
      case 'config':
        return <ConfigView />;
      default:
        return <OverviewView />;
    }
  };

  return (
    <div className={`app-container ${theme === 'emerald' ? 'theme-emerald' : ''}`}>
      <Sidebar />
      <div className="main">
        <Topbar />
        <div className="content">{renderActiveView()}</div>
      </div>
      <ActionDrawer />
      <Chatbot />
      <ToastContainer />
    </div>
  );
};
