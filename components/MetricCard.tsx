import React from 'react';

interface MetricCardProps {
  title: string;
  value: string | number;
  change?: {
    text: string;
    type: 'positive' | 'negative' | 'neutral';
  };
  icon?: React.ReactNode;
  color?: 'blue' | 'green' | 'amber' | 'indigo' | 'purple' | 'slate';
}

const MetricCard: React.FC<MetricCardProps> = ({ 
  title, 
  value, 
  change, 
  icon, 
  color = 'blue' 
}) => {
  const colorMap = {
    blue: {
      bg: 'bg-blue-50',
      text: 'text-blue-600',
      border: 'border-blue-100',
      iconBg: 'bg-blue-100/80 text-blue-700'
    },
    green: {
      bg: 'bg-emerald-50',
      text: 'text-emerald-600',
      border: 'border-emerald-100',
      iconBg: 'bg-emerald-100/80 text-emerald-700'
    },
    amber: {
      bg: 'bg-amber-50',
      text: 'text-amber-600',
      border: 'border-amber-100',
      iconBg: 'bg-amber-100/80 text-amber-700'
    },
    indigo: {
      bg: 'bg-indigo-50',
      text: 'text-indigo-600',
      border: 'border-indigo-100',
      iconBg: 'bg-indigo-100/80 text-indigo-700'
    },
    purple: {
      bg: 'bg-purple-50',
      text: 'text-purple-600',
      border: 'border-purple-100',
      iconBg: 'bg-purple-100/80 text-purple-700'
    },
    slate: {
      bg: 'bg-slate-50',
      text: 'text-slate-600',
      border: 'border-slate-100',
      iconBg: 'bg-slate-100/80 text-slate-700'
    }
  };

  const scheme = colorMap[color];

  return (
    <div className={`p-6 bg-white rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between hover:shadow-md transition-all duration-300`}>
      <div className="space-y-2">
        <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider block">
          {title}
        </span>
        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-black text-slate-900 tracking-tight">
            {value}
          </span>
          {change && (
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
              change.type === 'positive' ? 'bg-emerald-50 text-emerald-600' :
              change.type === 'negative' ? 'bg-rose-50 text-rose-600' :
              'bg-slate-100 text-slate-600'
            }`}>
              {change.text}
            </span>
          )}
        </div>
      </div>
      
      {icon && (
        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${scheme.iconBg}`}>
          {icon}
        </div>
      )}
    </div>
  );
};

export default MetricCard;
