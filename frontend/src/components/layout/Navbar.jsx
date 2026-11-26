import React from 'react';
import { Bell, ShieldCheck } from 'lucide-react';

export const Navbar = ({ title, subtitle }) => {
  return (
    <header className="h-16 bg-white border-b border-slate-200 px-8 flex items-center justify-between sticky top-0 z-10">
      <div>
        <h2 className="text-lg font-bold text-slate-900">{title}</h2>
        <p className="text-xs text-slate-500">{subtitle}</p>
      </div>

      <div className="flex items-center space-x-4">
        {/* Verification badge */}
        <div className="flex items-center space-x-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-medium border border-blue-100">
          <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
          <span>Claim Investigation Unit</span>
        </div>

        {/* Notifications Icon */}
        <button
          aria-label="Notifications"
          className="p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-50 transition-colors relative"
        >
          <Bell className="w-4 h-4" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-blue-600 rounded-full" />
        </button>

        {/* Profile Avatar */}
        <div className="flex items-center space-x-3 pl-2 border-l border-slate-200">
          <div className="w-8 h-8 rounded-full bg-blue-900 text-white flex items-center justify-center text-xs font-bold">
            CG
          </div>
          <div className="hidden sm:block text-left">
            <p className="text-xs font-semibold text-slate-900">Lead Officer</p>
            <p className="text-[10px] text-slate-500">Claims SIU</p>
          </div>
        </div>
      </div>
    </header>
  );
};
