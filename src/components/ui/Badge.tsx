import React from 'react';

interface BadgeProps {
  label: string;
  color?: string;
  bgColor?: string;
  className?: string;
  size?: 'sm' | 'md';
}

/** Compact status badge — matches dashboard card aesthetic */
export const Badge: React.FC<BadgeProps> = ({
  label,
  color = '#22C55E',
  bgColor,
  className = '',
  size = 'sm',
}) => {
  const sizeClasses = size === 'sm'
    ? 'text-[10px] px-2 py-0.5'
    : 'text-[11px] px-2.5 py-1';

  const bg = bgColor ?? `${color}18`; // 10% opacity fallback

  return (
    <span
      className={`inline-flex items-center font-bold uppercase tracking-wider rounded-full ${sizeClasses} ${className}`}
      style={{ color, backgroundColor: bg }}
    >
      {label}
    </span>
  );
};
