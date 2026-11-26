import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, FileSearch, History, ShieldAlert, Cpu } from 'lucide-react';

export const Sidebar = ({ modelStatus }) => {
  const navItems = [
    { name: 'Dashboard', to: '/', icon: LayoutDashboard },
    { name: 'Analyze Claim', to: '/analyze', icon: FileSearch },
    { name: 'Claim History', to: '/history', icon: History },
  ];

  return (
    <aside className="w-64 bg-[#172554] text-white flex flex-col shrink-0 min-h-screen">
      {/* Brand Header */}
      <div className="p-6 border-b border-blue-900/60 flex items-center space-x-3">
        <div className="p-2 bg-blue-600 rounded-lg text-white shadow-md">
          <ShieldAlert className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-xl font-bold tracking-tight text-white">ClaimGuard</h1>
          <p className="text-xs text-blue-300 font-medium">Fraud Detection AI</p>
        </div>
      </div>

      {/* Nav Links */}
      <nav className="flex-1 p-4 space-y-1.5">
        {navItems.map((item) => (
          <NavLink
            key={item.name}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) =>
              `flex items-center space-x-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-blue-100/80 hover:bg-blue-900/40 hover:text-white'
              }`
            }
          >
            <item.icon className="w-5 h-5" />
            <span>{item.name}</span>
          </NavLink>
        ))}
      </nav>

      {/* Model Engine Status Card */}
      <div className="p-4 m-4 rounded-xl bg-blue-950/60 border border-blue-900/50">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center space-x-2">
            <Cpu className="w-4 h-4 text-blue-400" />
            <span className="text-xs font-semibold text-blue-200">ML Pipeline</span>
          </div>
          <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/20 text-emerald-300">
            Active
          </span>
        </div>
        <p className="text-[11px] text-blue-300/80 leading-relaxed">
          HistGradientBoosting v1.0
        </p>
        <div className="mt-2 pt-2 border-t border-blue-900/40 flex justify-between text-[11px] text-blue-300">
          <span>Threshold</span>
          <span className="font-semibold text-white">
            {modelStatus ? `${(modelStatus.decision_threshold * 100).toFixed(0)}%` : '18%'}
          </span>
        </div>
      </div>

      {/* Footer info */}
      <div className="p-4 border-t border-blue-900/50 text-xs text-blue-300/60 text-center">
        Enterprise Claims Intelligence
      </div>
    </aside>
  );
};
