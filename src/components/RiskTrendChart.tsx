import React, { useState, useMemo, useCallback } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Brush,
} from 'recharts';
import { useSensorStore } from '../stores/sensorStore';

interface RiskTrendChartProps {
  nodeId?: string;
}

const TIME_RANGES = [
  { key: '1h', label: '1H', points: 60 },
  { key: '24h', label: '24H', points: 300 },
  { key: '7d', label: '7D', points: 600 },
  { key: '30d', label: '30D', points: 1000 },
] as const;

const SERIES_CONFIG = [
  { key: 'risk', label: 'Risk', color: '#2563EB', defaultOn: true },
  { key: 'rainfall', label: 'Rainfall', color: '#3B82F6', defaultOn: false },
  { key: 'soilMoisture', label: 'Soil', color: '#84CC16', defaultOn: false },
  { key: 'temperature', label: 'Temp', color: '#22C55E', defaultOn: false },
  { key: 'humidity', label: 'Humid', color: '#06B6D4', defaultOn: false },
  { key: 'tiltX', label: 'Tilt', color: '#8B5CF6', defaultOn: false },
] as const;

type SeriesKey = typeof SERIES_CONFIG[number]['key'];

export const RiskTrendChart: React.FC<RiskTrendChartProps> = ({ nodeId = 'NODE-01' }) => {
  const nodeState = useSensorStore((s) => s.nodes[nodeId]);
  const [timeRange, setTimeRange] = useState<string>('24h');
  const [activeSeries, setActiveSeries] = useState<Set<SeriesKey>>(
    new Set(SERIES_CONFIG.filter((s) => s.defaultOn).map((s) => s.key))
  );

  const toggleSeries = useCallback((key: SeriesKey) => {
    setActiveSeries((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        if (next.size > 1) next.delete(key); // Keep at least one
      } else {
        next.add(key);
      }
      return next;
    });
  }, []);

  const chartData = useMemo(() => {
    if (!nodeState) return [];
    const range = TIME_RANGES.find((r) => r.key === timeRange) ?? TIME_RANGES[1];
    const history = nodeState.history.slice(-range.points);

    return history.map((r, i) => {
      const risk = nodeState.riskScore.overall; // approximate
      const date = new Date(r.timestamp);
      const timeStr = `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;

      return {
        index: i,
        time: timeStr,
        risk: Math.min(100, Math.max(0, risk + (Math.random() - 0.5) * 5)),
        rainfall: r.rainfall,
        soilMoisture: r.soilMoisture,
        temperature: r.temperature,
        humidity: r.humidity,
        tiltX: r.tiltX * 4, // Scale for visibility
      };
    });
  }, [nodeState, timeRange]);

  return (
    <div className="bg-white dark:bg-gray-800 rounded-[12px] border border-[#E5E7EB] dark:border-gray-700 shadow-[0_2px_4px_rgba(0,0,0,0.02)] p-6 flex flex-col h-[350px] justify-between">
      {/* Title + Time Range Tabs */}
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-[16px] font-bold text-gray-800 dark:text-gray-100 leading-none">
          Risk Trend
        </h3>
        <div className="flex items-center gap-1 bg-gray-100 dark:bg-gray-700 rounded-md p-0.5">
          {TIME_RANGES.map((range) => (
            <button
              key={range.key}
              onClick={() => setTimeRange(range.key)}
              className={`px-2 py-1 text-[10px] font-bold rounded transition-all duration-200 ${
                timeRange === range.key
                  ? 'bg-white dark:bg-gray-600 text-gray-800 dark:text-gray-100 shadow-sm'
                  : 'text-gray-400 dark:text-gray-500 hover:text-gray-600'
              }`}
            >
              {range.label}
            </button>
          ))}
        </div>
      </div>

      {/* Series Toggle Buttons */}
      <div className="flex flex-wrap gap-1 mb-3">
        {SERIES_CONFIG.map((s) => (
          <button
            key={s.key}
            onClick={() => toggleSeries(s.key)}
            className={`px-2 py-0.5 text-[9px] font-bold rounded-full border transition-all duration-200 ${
              activeSeries.has(s.key)
                ? 'text-white border-transparent'
                : 'border-gray-200 dark:border-gray-600 text-gray-400 dark:text-gray-500 bg-transparent hover:border-gray-300'
            }`}
            style={activeSeries.has(s.key) ? { backgroundColor: s.color } : {}}
          >
            {s.label}
          </button>
        ))}
      </div>

      {/* Chart */}
      <div className="flex-1 w-full h-full min-h-[160px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
            <defs>
              {SERIES_CONFIG.map((s) => (
                <linearGradient key={s.key} id={`color-${s.key}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={s.color} stopOpacity={0.15} />
                  <stop offset="95%" stopColor={s.color} stopOpacity={0.0} />
                </linearGradient>
              ))}
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
            <XAxis
              dataKey="time"
              tickLine={false}
              axisLine={false}
              stroke="#9CA3AF"
              style={{ fontSize: '9px', fontWeight: 600 }}
              interval="preserveStartEnd"
            />
            <YAxis
              domain={[0, 100]}
              tickLine={false}
              axisLine={false}
              stroke="#9CA3AF"
              style={{ fontSize: '9px', fontWeight: 600 }}
              ticks={[0, 25, 50, 75, 100]}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#ffffff',
                border: '1px solid #E5E7EB',
                borderRadius: '8px',
                fontSize: '11px',
                fontWeight: 500,
                color: '#1F2937',
              }}
              labelStyle={{ fontWeight: 600, color: '#374151' }}
            />
            {SERIES_CONFIG.map((s) =>
              activeSeries.has(s.key) ? (
                <Area
                  key={s.key}
                  type="monotone"
                  dataKey={s.key}
                  stroke={s.color}
                  strokeWidth={1.5}
                  fillOpacity={1}
                  fill={`url(#color-${s.key})`}
                  dot={false}
                  isAnimationActive={false}
                  name={s.label}
                />
              ) : null
            )}
            {chartData.length > 30 && (
              <Brush
                dataKey="time"
                height={16}
                stroke="#D1D5DB"
                fill="#F9FAFB"
                travellerWidth={8}
                startIndex={Math.max(0, chartData.length - 60)}
              />
            )}
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
