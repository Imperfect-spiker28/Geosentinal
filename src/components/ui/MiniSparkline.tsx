import React, { useMemo } from 'react';
import { ResponsiveContainer, AreaChart, Area } from 'recharts';

interface MiniSparklineProps {
  data: number[];
  color?: string;
  height?: number;
  className?: string;
}

/** Tiny inline sparkline chart for sensor cards — no axes, no tooltip */
export const MiniSparkline: React.FC<MiniSparklineProps> = React.memo(({
  data,
  color = '#2563EB',
  height = 32,
  className = '',
}) => {
  const chartData = useMemo(
    () => data.map((value, index) => ({ index, value })),
    [data]
  );

  if (data.length < 2) return null;

  return (
    <div className={`w-full ${className}`} style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={chartData} margin={{ top: 2, right: 0, left: 0, bottom: 2 }}>
          <defs>
            <linearGradient id={`spark-${color.replace('#', '')}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={color} stopOpacity={0.2} />
              <stop offset="95%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <Area
            type="monotone"
            dataKey="value"
            stroke={color}
            strokeWidth={1.5}
            fill={`url(#spark-${color.replace('#', '')})`}
            dot={false}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
});

MiniSparkline.displayName = 'MiniSparkline';
