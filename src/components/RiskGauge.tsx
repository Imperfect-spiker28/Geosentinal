import React, { useMemo } from 'react';
import { formatRelativeTime } from '../utils/formatters';
import type { RiskContributions } from '../data/types';

interface RiskGaugeProps {
  progress?: number;
  statusText?: string;
  color?: string;
  contributions?: RiskContributions;
  confidence?: number;
  lastCalculated?: number;
}

const ZONE_COLORS = [
  { start: 0, end: 20, color: '#22C55E' },
  { start: 20, end: 30, color: '#84CC16' },
  { start: 30, end: 60, color: '#FACC15' },
  { start: 60, end: 80, color: '#F97316' },
  { start: 80, end: 100, color: '#DC2626' },
];

export const RiskGauge: React.FC<RiskGaugeProps> = ({
  progress = 0,
  statusText = 'Low Risk',
  color = '#22C55E',
  contributions,
  confidence,
  lastCalculated,
}) => {
  const radius = 70;
  const cx = 100;
  const cy = 105;
  const halfCircumference = Math.PI * radius;

  // Needle angle — maps 0-100 to 180°-0° (left to right arc)
  const needleAngle = useMemo(() => {
    const clamped = Math.min(Math.max(progress, 0), 100);
    return 180 - (clamped / 100) * 180;
  }, [progress]);

  // Needle tip position
  const needleLength = radius - 12;
  const needleRad = (needleAngle * Math.PI) / 180;
  const needleX = cx + needleLength * Math.cos(needleRad);
  const needleY = cy - needleLength * Math.sin(needleRad);

  // Top contributing factors
  const topFactors = useMemo(() => {
    if (!contributions) return [];
    const entries = Object.entries(contributions) as [string, number][];
    return entries
      .filter(([, v]) => v > 5)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([key, val]) => ({
        label: key.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase()),
        value: Math.round(val),
      }));
  }, [contributions]);

  return (
    <div className="bg-white dark:bg-gray-800 rounded-[12px] border border-[#E5E7EB] dark:border-gray-700 shadow-[0_2px_4px_rgba(0,0,0,0.02)] p-6 flex flex-col h-[350px] justify-between">
      {/* Title + Confidence */}
      <div className="flex items-center justify-between">
        <h3 className="text-[16px] font-bold text-gray-800 dark:text-gray-100 leading-none">
          Landslide Risk Index
        </h3>
        {confidence !== undefined && (
          <span className="text-[10px] font-bold text-gray-400 dark:text-gray-500 bg-gray-100 dark:bg-gray-700 px-2 py-0.5 rounded-full">
            {confidence}% confidence
          </span>
        )}
      </div>

      {/* Gauge Visual */}
      <div className="relative flex flex-col items-center justify-center flex-1 mt-4">
        <svg viewBox="0 0 200 130" className="w-full max-w-[260px]">
          {/* Color zone arcs */}
          {ZONE_COLORS.map((zone) => {
            const startAngle = 180 - (zone.start / 100) * 180;
            const endAngle = 180 - (zone.end / 100) * 180;
            const startRad = (startAngle * Math.PI) / 180;
            const endRad = (endAngle * Math.PI) / 180;
            const x1 = cx + radius * Math.cos(startRad);
            const y1 = cy - radius * Math.sin(startRad);
            const x2 = cx + radius * Math.cos(endRad);
            const y2 = cy - radius * Math.sin(endRad);
            const largeArc = Math.abs(startAngle - endAngle) > 180 ? 1 : 0;

            return (
              <path
                key={zone.start}
                d={`M ${x1} ${y1} A ${radius} ${radius} 0 ${largeArc} 0 ${x2} ${y2}`}
                fill="none"
                stroke={zone.color}
                strokeWidth="14"
                strokeLinecap="round"
                opacity={0.2}
              />
            );
          })}

          {/* Active Progress Arc */}
          <path
            d={`M ${cx - radius} ${cy} A ${radius} ${radius} 0 0 1 ${cx + radius} ${cy}`}
            fill="none"
            stroke={color}
            strokeWidth="14"
            strokeLinecap="round"
            strokeDasharray={halfCircumference}
            strokeDashoffset={halfCircumference - (halfCircumference * Math.min(Math.max(progress, 0), 100)) / 100}
            className="transition-all duration-300 ease-out"
          />

          {/* Needle */}
          <line
            x1={cx}
            y1={cy}
            x2={needleX}
            y2={needleY}
            stroke="#374151"
            strokeWidth="2.5"
            strokeLinecap="round"
            className="transition-all duration-300 ease-out dark:stroke-gray-300"
          />
          {/* Needle center dot */}
          <circle cx={cx} cy={cy} r="5" fill="#374151" className="dark:fill-gray-300" />
          <circle cx={cx} cy={cy} r="2.5" fill="white" className="dark:fill-gray-800" />

          {/* Scale Labels */}
          <text x={cx - radius} y={cy + 20} textAnchor="middle" className="text-[10px] fill-gray-400 font-bold">
            0
          </text>
          <text x={cx + radius} y={cy + 20} textAnchor="middle" className="text-[10px] fill-gray-400 font-bold">
            100
          </text>
        </svg>

        {/* Floating text display */}
        <div className="absolute top-[50%] left-[50%] translate-x-[-50%] translate-y-[-20%] text-center mt-2">
          <div className="text-[34px] font-bold text-gray-900 dark:text-gray-100 leading-none tracking-tight tabular-nums">
            {progress} <span className="text-[28px] font-bold text-gray-700 dark:text-gray-300">%</span>
          </div>
          <div className="text-[14px] font-semibold text-gray-500 dark:text-gray-400 mt-1.5 uppercase tracking-wider">
            {statusText}
          </div>
        </div>
      </div>

      {/* Bottom — Contributing factors + last calculated */}
      <div className="flex items-center justify-between mt-2 text-[10px] text-gray-400 dark:text-gray-500">
        <div className="flex items-center gap-2">
          {topFactors.map((f) => (
            <span key={f.label} className="bg-gray-100 dark:bg-gray-700 px-1.5 py-0.5 rounded font-semibold">
              {f.label}: {f.value}%
            </span>
          ))}
        </div>
        {lastCalculated && (
          <span className="font-medium">{formatRelativeTime(lastCalculated)}</span>
        )}
      </div>
    </div>
  );
};
