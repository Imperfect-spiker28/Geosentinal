import React from 'react';

interface SensorCardProps {
  label: string;
  value: string;
  unit?: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  iconColorClass: string;
  iconBgClass: string;
}

export const SensorCard: React.FC<SensorCardProps> = ({
  label,
  value,
  unit,
  icon: Icon,
  iconColorClass,
  iconBgClass,
}) => {
  return (
    <div className="bg-white rounded-[12px] border border-[#E5E7EB] shadow-[0_2px_4px_rgba(0,0,0,0.02)] p-4 flex items-center justify-between transition-all duration-200 hover:shadow-[0_4px_6px_rgba(0,0,0,0.04)] hover:border-[#D1D5DB]">
      <div className="flex flex-col">
        <span className="text-[12px] font-medium text-gray-500 mb-2">
          {label}
        </span>
        <div className="flex items-baseline">
          <span className="text-[22px] font-bold text-gray-900 leading-none">
            {value}
          </span>
          {unit && (
            <span className="text-[14px] font-medium text-gray-500 ml-1">
              {unit}
            </span>
          )}
        </div>
      </div>
      <div className={`${iconBgClass} p-3 rounded-full flex items-center justify-center shrink-0`}>
        <Icon className={`w-5 h-5 ${iconColorClass}`} strokeWidth={2} />
      </div>
    </div>
  );
};
