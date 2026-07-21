import React from 'react';
import { MiniSparkline } from './ui/MiniSparkline';
import { formatRelativeTime } from '../utils/formatters';
import type { SensorStats } from '../data/types';

interface SensorCardProps {
  label: string;
  value: string;
  unit?: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  iconColorClass: string;
  iconBgClass: string;
  stats?: SensorStats;
  color?: string;
}

export const SensorCard: React.FC<SensorCardProps> = ({
  label,
  value,
  unit,
  icon: Icon,
  iconColorClass,
  iconBgClass,
  stats,
  color = '#2563EB',
}) => {
  const healthDotColor = stats
    ? stats.health === 'good' ? '#22C55E'
    : stats.health === 'warning' ? '#FACC15'
    : stats.health === 'critical' ? '#DC2626'
    : '#6B7280'
    : '#6B7280';

  return (
    <div className="bg-white dark:bg-gray-800 rounded-[12px] border border-[#E5E7EB] dark:border-gray-700 shadow-[0_2px_4px_rgba(0,0,0,0.02)] p-4 flex flex-col justify-between transition-all duration-200 hover:shadow-[0_4px_6px_rgba(0,0,0,0.04)] hover:border-[#D1D5DB] dark:hover:border-gray-600">
      {/* Top row — label, icon, health dot */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className="text-[12px] font-medium text-gray-500 dark:text-gray-400">
            {label}
          </span>
          {/* Health indicator dot */}
          <span
            className="w-1.5 h-1.5 rounded-full inline-block"
            style={{ backgroundColor: healthDotColor }}
            title={stats?.health ?? 'unknown'}
          />
        </div>
        <div className={`${iconBgClass} p-2.5 rounded-full flex items-center justify-center shrink-0`}>
          <Icon className={`w-4 h-4 ${iconColorClass}`} strokeWidth={2} />
        </div>
      </div>

      {/* Value */}
      <div className="flex items-baseline mb-2">
        <span className="text-[22px] font-bold text-gray-900 dark:text-gray-100 leading-none tabular-nums">
          {value}
        </span>
        {unit && (
          <span className="text-[14px] font-medium text-gray-500 dark:text-gray-400 ml-1">
            {unit}
          </span>
        )}
      </div>

      {/* Mini sparkline */}
      {stats && stats.history.length > 2 && (
        <MiniSparkline data={stats.history} color={color} height={28} className="mb-2" />
      )}

      {/* Stats row */}
      {stats && (
        <div className="flex items-center justify-between text-[10px] text-gray-400 dark:text-gray-500 font-medium">
          <span>↓{stats.min.toFixed(1)}</span>
          <span>avg {stats.avg.toFixed(1)}</span>
          <span>↑{stats.max.toFixed(1)}</span>
          {stats.lastUpdated && (
            <span className="hidden sm:inline">{formatRelativeTime(stats.lastUpdated)}</span>
          )}
        </div>
      )}
    </div>
  );
};
