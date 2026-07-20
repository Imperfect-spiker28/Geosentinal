import React from 'react';
import { Wifi } from 'lucide-react';

export const StatusCard: React.FC = () => {
  return (
    <div className="bg-white rounded-[12px] border border-[#E5E7EB] shadow-[0_2px_4px_rgba(0,0,0,0.02)] p-5 flex items-center justify-between">
      {/* Node column */}
      <div className="flex-1 flex flex-col justify-center min-w-0 border-r border-[#E5E7EB] md:pr-6">
        <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-1">
          Node
        </span>
        <span className="text-[15px] font-bold text-gray-800 truncate">
          NODE-01
        </span>
        <span className="text-[12px] text-gray-500 truncate mt-0.5">
          Mundakkayam North
        </span>
      </div>

      {/* Status column */}
      <div className="flex-1 flex flex-col justify-center min-w-0 border-r border-[#E5E7EB] md:px-6">
        <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-1">
          Status
        </span>
        <span className="text-[15px] font-bold text-[#22C55E]">
          ONLINE
        </span>
      </div>

      {/* Last Update column */}
      <div className="flex-1 flex flex-col justify-center min-w-0 border-r border-[#E5E7EB] md:px-6">
        <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-1">
          Last Update
        </span>
        <span className="text-[15px] font-medium text-gray-800">
          10:24:15 AM
        </span>
      </div>

      {/* Signal column & Wifi Icon */}
      <div className="flex-1 flex items-center justify-between min-w-0 md:pl-6">
        <div className="flex flex-col justify-center">
          <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-1">
            Signal
          </span>
          <span className="text-[15px] font-bold text-gray-800">
            0 dBm
          </span>
        </div>
        <div className="bg-green-50 p-2.5 rounded-full flex items-center justify-center">
          <Wifi className="w-5 h-5 text-[#22C55E]" strokeWidth={2} />
        </div>
      </div>
    </div>
  );
};
