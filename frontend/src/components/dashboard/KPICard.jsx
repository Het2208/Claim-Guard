import React from 'react';

export const KPICard = ({
  title,
  value,
  subtitle,
  icon: Icon,
  variant = 'default',
}) => {
  const getVariantStyles = () => {
    switch (variant) {
      case 'primary':
        return {
          iconBg: 'bg-blue-50 text-blue-600',
          border: 'border-blue-100',
        };
      case 'danger':
        return {
          iconBg: 'bg-red-50 text-red-600',
          border: 'border-red-100',
        };
      case 'success':
        return {
          iconBg: 'bg-emerald-50 text-emerald-600',
          border: 'border-emerald-100',
        };
      case 'warning':
        return {
          iconBg: 'bg-amber-50 text-amber-600',
          border: 'border-amber-100',
        };
      default:
        return {
          iconBg: 'bg-slate-50 text-slate-600',
          border: 'border-slate-100',
        };
    }
  };

  const styles = getVariantStyles();

  return (
    <div className={`bg-white rounded-xl p-6 border ${styles.border} shadow-xs hover:shadow-sm transition-shadow`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{title}</p>
          <h3 className="text-2xl font-bold text-slate-900 mt-1">{value}</h3>
          {subtitle && <p className="text-xs text-slate-500 mt-1">{subtitle}</p>}
        </div>
        <div className={`p-3 rounded-xl ${styles.iconBg}`}>
          <Icon className="w-6 h-6" />
        </div>
      </div>
    </div>
  );
};
