import React from 'react';

interface LiveIndicatorProps {
  label?: string;
  size?: 'sm' | 'md';
  className?: string;
}

/** Pulsing green dot indicating live data — subtle SCADA-style */
export const LiveIndicator: React.FC<LiveIndicatorProps> = ({
  label = 'Live',
  size = 'sm',
  className = '',
}) => {
  const dotSize = size === 'sm' ? 'w-2 h-2' : 'w-2.5 h-2.5';
  const textSize = size === 'sm' ? 'text-[10px]' : 'text-[11px]';

  return (
    <span className={`inline-flex items-center gap-1.5 ${className}`}>
      <span className="relative flex">
        <span
          className={`absolute inline-flex ${dotSize} rounded-full bg-green-400 opacity-75 animate-ping`}
          style={{ animationDuration: '2s' }}
        />
        <span className={`relative inline-flex ${dotSize} rounded-full bg-[#22C55E]`} />
      </span>
      {label && (
        <span className={`${textSize} font-semibold text-[#22C55E] uppercase tracking-wider`}>
          {label}
        </span>
      )}
    </span>
  );
};
