import React from 'react';

const StatsCard = ({ title, value, icon: Icon, trend, trendType = 'up', className = '' }) => {
  const isTrendUp = trendType === 'up';

  return (
    <div className={`p-6 bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all duration-300 ${className}`}>
      <div className="flex justify-between items-start mb-4">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <h3 className="text-2xl font-bold text-slate-800 mt-1">{value}</h3>
        </div>
        <div className="p-3 bg-brand-50 text-brand-600 rounded-xl">
          <Icon className="w-6 h-6" />
        </div>
      </div>
      {trend && (
        <div className="flex items-center gap-1.5 mt-2">
          <span
            className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
              isTrendUp
                ? 'bg-emerald-50 text-emerald-600'
                : 'bg-rose-50 text-rose-600'
            }`}
          >
            {trend}
          </span>
          <span className="text-xs text-slate-400">so với tháng trước</span>
        </div>
      )}
    </div>
  );
};

export default StatsCard;
