import React, { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar.jsx';
import { Navbar } from './Navbar.jsx';
import { getModelStatus } from '../../services/api.js';

export const MainLayout = () => {
  const location = useLocation();
  const [modelStatus, setModelStatus] = useState(null);

  useEffect(() => {
    getModelStatus()
      .then(setModelStatus)
      .catch((err) => console.error('Failed to fetch model status:', err));
  }, []);

  const getHeaderInfo = () => {
    switch (location.pathname) {
      case '/analyze':
        return {
          title: 'Analyze Claim',
          subtitle: 'Evaluate insurance claims using real-time machine learning inference',
        };
      case '/history':
        return {
          title: 'Claim History',
          subtitle: 'Search, filter, and review previously processed vehicle claims',
        };
      case '/':
      default:
        return {
          title: 'Fraud Analytics Dashboard',
          subtitle: 'Real-time performance metrics and fraud detection indicators',
        };
    }
  };

  const { title, subtitle } = getHeaderInfo();

  return (
    <div className="flex h-screen bg-[#F8FAFC] overflow-hidden">
      <Sidebar modelStatus={modelStatus} />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Navbar title={title} subtitle={subtitle} />
        <main className="flex-1 overflow-y-auto p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
