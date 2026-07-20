import React from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';

const data = [
  { hour: 0, time: '10:00 AM', risk: 0 },
  { hour: 1, time: '11:00 AM', risk: 0 },
  { hour: 2, time: '12:00 PM', risk: 0 },
  { hour: 3, time: '1:00 PM', risk: 0 },
  { hour: 4, time: '2:00 PM', risk: 0 },
  { hour: 5, time: '3:00 PM', risk: 0 },
  { hour: 6, time: '4:00 PM', risk: 0 },
  { hour: 7, time: '5:00 PM', risk: 0 },
  { hour: 8, time: '6:00 PM', risk: 0 },
  { hour: 9, time: '7:00 PM', risk: 0 },
  { hour: 10, time: '8:00 PM', risk: 0 },
  { hour: 11, time: '9:00 PM', risk: 0 },
  { hour: 12, time: '10:00 PM', risk: 0 },
  { hour: 13, time: '11:00 PM', risk: 0 },
  { hour: 14, time: '12:00 AM', risk: 0 },
  { hour: 15, time: '1:00 AM', risk: 0 },
  { hour: 16, time: '2:00 AM', risk: 0 },
  { hour: 17, time: '3:00 AM', risk: 0 },
  { hour: 18, time: '4:00 AM', risk: 0 },
  { hour: 19, time: '5:00 AM', risk: 0 },
  { hour: 20, time: '6:00 AM', risk: 0 },
  { hour: 21, time: '7:00 AM', risk: 0 },
  { hour: 22, time: '8:00 AM', risk: 0 },
  { hour: 23, time: '9:00 AM', risk: 0 },
  { hour: 24, time: '10:00 AM', risk: 0 },
];

const formatXAxis = (hour: number) => {
  const item = data.find((d) => d.hour === hour);
  return item ? item.time : '';
};

export const RiskTrendChart: React.FC = () => {
  return (
    <div className="bg-white rounded-[12px] border border-[#E5E7EB] shadow-[0_2px_4px_rgba(0,0,0,0.02)] p-6 flex flex-col h-[350px] justify-between">
      {/* Title */}
      <h3 className="text-[16px] font-bold text-gray-800 leading-none mb-4">
        Risk Trend (24 Hours)
      </h3>

      {/* Chart Visual */}
      <div className="flex-1 w-full h-full min-h-[220px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={data}
            margin={{ top: 10, right: 10, left: -25, bottom: 0 }}
          >
            <defs>
              <linearGradient id="colorRisk" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#2563EB" stopOpacity={0.15}/>
                <stop offset="95%" stopColor="#2563EB" stopOpacity={0.0}/>
              </linearGradient>
            </defs>
            <CartesianGrid 
              strokeDasharray="3 3" 
              vertical={false} 
              stroke="#E5E7EB" 
            />
            <XAxis
              dataKey="hour"
              type="number"
              domain={[0, 24]}
              tickLine={false}
              axisLine={false}
              stroke="#9CA3AF"
              style={{ fontSize: '10px', fontWeight: 600 }}
              tickFormatter={formatXAxis}
              ticks={[0, 6, 12, 18, 24]}
            />
            <YAxis
              domain={[0, 100]}
              tickLine={false}
              axisLine={false}
              stroke="#9CA3AF"
              style={{ fontSize: '10px', fontWeight: 600 }}
              ticks={[0, 25, 50, 75, 100]}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#ffffff',
                border: '1px solid #E5E7EB',
                borderRadius: '8px',
                fontSize: '12px',
                fontWeight: 500,
                color: '#1F2937',
              }}
              formatter={(value) => [`${value}%`, 'Risk Index']}
              labelStyle={{ fontWeight: 600, color: '#374151' }}
            />
            <Area
              type="monotone"
              dataKey="risk"
              stroke="#2563EB"
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#colorRisk)"
              activeDot={{ r: 5, strokeWidth: 0, fill: '#2563EB' }}
              dot={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
