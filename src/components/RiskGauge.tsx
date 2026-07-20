import React from 'react';

interface RiskGaugeProps {
  progress?: number; // Value between 0 and 100
  statusText?: string;
  color?: string; // Hex color for active progress
}

export const RiskGauge: React.FC<RiskGaugeProps> = ({
  progress = 42,
  statusText = 'Moderate Risk',
  color = '#FBBF24',
}) => {
  // SVG circular arc parameters:
  // Center: (100, 110), Radius: 70
  // Half circumference = Math.PI * 70 = 219.91
  const radius = 70;
  const cx = 100;
  const cy = 105;
  const halfCircumference = Math.PI * radius; // Approx 219.9
  const strokeDashoffset = halfCircumference - (halfCircumference * Math.min(Math.max(progress, 0), 100)) / 100;

  return (
    <div className="bg-white rounded-[12px] border border-[#E5E7EB] shadow-[0_2px_4px_rgba(0,0,0,0.02)] p-6 flex flex-col h-[350px] justify-between">
      {/* Title */}
      <h3 className="text-[16px] font-bold text-gray-800 leading-none">
        Landslide Risk Index
      </h3>

      {/* Gauge Visual */}
      <div className="relative flex flex-col items-center justify-center flex-1 mt-4">
        {/* SVG Gauge */}
        <svg 
          viewBox="0 0 200 130" 
          className="w-full max-w-[260px]"
        >
          {/* Background Arc */}
          <path
            d={`M ${cx - radius} ${cy} A ${radius} ${radius} 0 0 1 ${cx + radius} ${cy}`}
            fill="none"
            stroke="#E5E7EB"
            strokeWidth="14"
            strokeLinecap="round"
          />

          {/* Active Progress Arc */}
          <path
            d={`M ${cx - radius} ${cy} A ${radius} ${radius} 0 0 1 ${cx + radius} ${cy}`}
            fill="none"
            stroke={color}
            strokeWidth="14"
            strokeLinecap="round"
            strokeDasharray={halfCircumference}
            strokeDashoffset={strokeDashoffset}
            className="transition-all duration-1000 ease-out"
          />

          {/* Scale Labels inside SVG */}
          <text 
            x={cx - radius} 
            y={cy + 20} 
            textAnchor="middle" 
            className="text-[10px] fill-gray-400 font-bold"
          >
            0
          </text>
          <text 
            x={cx + radius} 
            y={cy + 20} 
            textAnchor="middle" 
            className="text-[10px] fill-gray-400 font-bold"
          >
            100
          </text>
        </svg>

        {/* Floating text display at center of gauge arc */}
        <div className="absolute top-[50%] left-[50%] translate-x-[-50%] translate-y-[-20%] text-center mt-2">
          <div className="text-[34px] font-bold text-gray-900 leading-none tracking-tight">
            {progress} <span className="text-[28px] font-bold text-gray-700">%</span>
          </div>
          <div className="text-[14px] font-semibold text-gray-500 mt-1.5 uppercase tracking-wider">
            {statusText}
          </div>
        </div>
      </div>
    </div>
  );
};
