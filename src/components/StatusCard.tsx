import React, { useState, useEffect } from 'react';
import { Wifi, Battery, MapPin, Clock, Radio, Sun, Thermometer, ChevronDown } from 'lucide-react';
import { useNodeStore } from '../stores/nodeStore';
import { useSensorStore } from '../stores/sensorStore';
import { LiveIndicator } from './ui/LiveIndicator';
import { Badge } from './ui/Badge';
import { formatTime, formatRelativeTime, getBatteryColor, getSignalColor } from '../utils/formatters';

export const StatusCard: React.FC = () => {
  const nodes = useNodeStore((s) => s.nodes);
  useSensorStore((s) => s.lastGlobalUpdate); // subscribe for live updates
  const [selectedNodeId, setSelectedNodeId] = useState(nodes[0]?.id ?? 'NODE-01');
  const [showDropdown, setShowDropdown] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());

  const node = nodes.find((n) => n.id === selectedNodeId) ?? nodes[0];
  const onlineCount = nodes.filter((n) => n.status === 'online' || n.status === 'warning').length;
  const offlineCount = nodes.filter((n) => n.status === 'offline').length;

  // Live clock
  useEffect(() => {
    const id = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  if (!node) return null;

  return (
    <div className="bg-white dark:bg-gray-800 rounded-[12px] border border-[#E5E7EB] dark:border-gray-700 shadow-[0_2px_4px_rgba(0,0,0,0.02)] p-5">
      {/* Top bar — system status + time + summary */}
      <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#E5E7EB] dark:border-gray-700">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <LiveIndicator label="System Online" size="md" />
          </div>
          <div className="hidden sm:flex items-center gap-1.5 text-[12px] text-gray-500 dark:text-gray-400 font-medium">
            <Clock className="w-3.5 h-3.5" />
            {formatTime(currentTime.getTime())}
          </div>
        </div>
        <div className="flex items-center gap-3 text-[11px] font-bold">
          <span className="text-[#22C55E]">{onlineCount} Online</span>
          <span className="text-gray-300 dark:text-gray-600">|</span>
          <span className="text-[#6B7280]">{offlineCount} Offline</span>
        </div>
      </div>

      {/* Node details row */}
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        {/* Node selector */}
        <div className="flex-1 flex flex-col justify-center min-w-0 border-r border-[#E5E7EB] dark:border-gray-700 pr-6">
          <span className="text-[11px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-1">
            Node
          </span>
          <div className="relative">
            <button
              onClick={() => setShowDropdown(!showDropdown)}
              className="flex items-center gap-1.5 text-[15px] font-bold text-gray-800 dark:text-gray-100 hover:text-[#2563EB] transition-colors duration-200"
            >
              {node.id}
              <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
            </button>
            <span className="text-[12px] text-gray-500 dark:text-gray-400 truncate mt-0.5 block">
              {node.name}
            </span>
            {showDropdown && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setShowDropdown(false)} />
                <div className="absolute left-0 top-10 z-20 bg-white dark:bg-gray-800 rounded-lg border border-[#E5E7EB] dark:border-gray-700 shadow-lg py-1 min-w-[200px]">
                  {nodes.map((n) => (
                    <button
                      key={n.id}
                      onClick={() => { setSelectedNodeId(n.id); setShowDropdown(false); }}
                      className={`w-full text-left px-3 py-2 text-[12px] font-medium transition-colors duration-150 ${
                        n.id === selectedNodeId
                          ? 'bg-[#2563EB]/10 text-[#2563EB]'
                          : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
                      }`}
                    >
                      <span className="font-bold">{n.id}</span>
                      <span className="text-gray-400 dark:text-gray-500 ml-2">{n.name}</span>
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Status */}
        <div className="flex flex-col justify-center min-w-0 border-r border-[#E5E7EB] dark:border-gray-700 pr-6">
          <span className="text-[11px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-1">
            Status
          </span>
          <Badge
            label={node.status.toUpperCase()}
            color={node.status === 'online' ? '#22C55E' : node.status === 'offline' ? '#6B7280' : '#FACC15'}
            size="md"
          />
        </div>

        {/* Battery */}
        <div className="flex flex-col justify-center min-w-0 border-r border-[#E5E7EB] dark:border-gray-700 pr-6">
          <span className="text-[11px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-1">
            Battery
          </span>
          <div className="flex items-center gap-1.5">
            <Battery className="w-4 h-4" style={{ color: getBatteryColor(node.battery) }} />
            <span className="text-[15px] font-bold text-gray-800 dark:text-gray-100">{Math.round(node.battery)}%</span>
          </div>
        </div>

        {/* Signal */}
        <div className="flex flex-col justify-center min-w-0 border-r border-[#E5E7EB] dark:border-gray-700 pr-6">
          <span className="text-[11px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-1">
            Signal
          </span>
          <div className="flex items-center gap-1.5">
            <Wifi className="w-4 h-4" style={{ color: getSignalColor(node.signalRssi) }} />
            <span className="text-[15px] font-bold text-gray-800 dark:text-gray-100">{node.signalRssi} dBm</span>
          </div>
        </div>

        {/* Last Sync */}
        <div className="flex flex-col justify-center min-w-0 border-r border-[#E5E7EB] dark:border-gray-700 pr-6">
          <span className="text-[11px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-1">
            Last Update
          </span>
          <span className="text-[14px] font-medium text-gray-800 dark:text-gray-200">
            {formatRelativeTime(node.lastSync)}
          </span>
        </div>

        {/* Solar + GPS */}
        <div className="flex flex-col justify-center min-w-0">
          <span className="text-[11px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-1">
            Solar
          </span>
          <div className="flex items-center gap-1.5">
            <Sun className={`w-4 h-4 ${node.solarCharging ? 'text-[#FACC15]' : 'text-gray-300 dark:text-gray-600'}`} />
            <span className="text-[14px] font-medium text-gray-800 dark:text-gray-200">
              {node.solarCharging ? 'Charging' : 'Off'}
            </span>
          </div>
        </div>
      </div>

      {/* Bottom details */}
      <div className="flex flex-wrap items-center gap-4 mt-3 pt-3 border-t border-[#E5E7EB] dark:border-gray-700 text-[11px] text-gray-400 dark:text-gray-500 font-medium">
        <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{node.gps.lat.toFixed(4)}°N, {node.gps.lng.toFixed(4)}°E</span>
        <span className="flex items-center gap-1"><Radio className="w-3 h-3" />FW {node.firmware}</span>
        <span className="flex items-center gap-1"><Clock className="w-3 h-3" />TX every {node.transmissionInterval}s</span>
        <span className="flex items-center gap-1"><Thermometer className="w-3 h-3" />Board {node.nodeTemperature}°C</span>
        <span>Health: {node.healthScore}/100</span>
      </div>
    </div>
  );
};
