import React, { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import { Pause, Play, Download, ArrowDown } from 'lucide-react';
import { useSensorStore } from '../stores/sensorStore';
import { useNodeStore } from '../stores/nodeStore';
import { RISK_COLORS } from '../data/mockNodes';
import { formatTime, toCSV, downloadFile } from '../utils/formatters';
import { SearchBar } from '../components/ui/SearchBar';
import { LiveIndicator } from '../components/ui/LiveIndicator';
import { Badge } from '../components/ui/Badge';
import type { SensorReading, RiskCategory } from '../data/types';
import { riskEngine } from '../utils/riskEngine';

interface LiveDataEntry extends SensorReading {
  risk: number;
  riskCategory: RiskCategory;
  nodeName: string;
}

const MAX_ENTRIES = 200;

const LiveDataPage: React.FC = () => {
  const nodes = useNodeStore((s) => s.nodes);
  const sensorNodes = useSensorStore((s) => s.nodes);
  const lastUpdate = useSensorStore((s) => s.lastGlobalUpdate);

  const [paused, setPaused] = useState(false);
  const [autoScroll, setAutoScroll] = useState(true);
  const [search, setSearch] = useState('');
  const [entries, setEntries] = useState<LiveDataEntry[]>([]);
  const tableRef = useRef<HTMLDivElement>(null);
  const prevUpdateRef = useRef(lastUpdate);

  // Append new entries when data updates (if not paused)
  useEffect(() => {
    if (paused || lastUpdate === prevUpdateRef.current) return;
    prevUpdateRef.current = lastUpdate;

    const newEntries: LiveDataEntry[] = [];
    for (const node of nodes) {
      const nodeState = sensorNodes[node.id];
      if (!nodeState || node.status === 'offline') continue;
      const reading = nodeState.current;
      const risk = riskEngine.calculate(reading, []);
      newEntries.push({
        ...reading,
        risk: risk.overall,
        riskCategory: risk.category,
        nodeName: node.name,
      });
    }

    setEntries((prev) => [...prev, ...newEntries].slice(-MAX_ENTRIES));
  }, [lastUpdate, paused, nodes, sensorNodes]);

  // Auto-scroll
  useEffect(() => {
    if (autoScroll && tableRef.current) {
      tableRef.current.scrollTop = tableRef.current.scrollHeight;
    }
  }, [entries, autoScroll]);

  const filteredEntries = useMemo(() => {
    if (!search) return entries;
    const lower = search.toLowerCase();
    return entries.filter((e) =>
      e.nodeId.toLowerCase().includes(lower) || e.nodeName.toLowerCase().includes(lower)
    );
  }, [entries, search]);

  const handleExport = useCallback(() => {
    const headers = ['Timestamp', 'Node', 'Name', 'Temp(°C)', 'Humidity(%)', 'Rainfall(mm)', 'Soil(%)', 'TiltX(°)', 'TiltY(°)', 'AccelX(g)', 'AccelY(g)', 'Risk(%)', 'Status'];
    const rows = filteredEntries.map((e) => [
      formatTime(e.timestamp), e.nodeId, e.nodeName,
      e.temperature.toFixed(1), e.humidity.toFixed(1), e.rainfall.toFixed(1), e.soilMoisture.toFixed(1),
      e.tiltX.toFixed(2), e.tiltY.toFixed(2), e.accelerationX.toFixed(2), e.accelerationY.toFixed(2),
      String(e.risk), e.riskCategory,
    ]);
    downloadFile(toCSV(headers, rows), `geosentinel_live_${Date.now()}.csv`);
  }, [filteredEntries]);

  const getRiskColor = useCallback((category: RiskCategory) => RISK_COLORS[category] ?? '#6B7280', []);

  return (
    <>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <h1 className="text-[20px] font-bold text-gray-800 dark:text-gray-100">Live Data</h1>
          {!paused && <LiveIndicator />}
          <span className="text-[12px] text-gray-400 dark:text-gray-500 font-medium">{entries.length} entries</span>
        </div>
        <div className="flex items-center gap-2">
          <SearchBar value={search} onChange={setSearch} placeholder="Filter by node..." className="w-[200px]" />
          <button
            onClick={() => setPaused(!paused)}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-[12px] font-semibold transition-all duration-200 ${
              paused ? 'bg-[#22C55E] text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200'
            }`}
          >
            {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
            {paused ? 'Resume' : 'Pause'}
          </button>
          <button
            onClick={() => setAutoScroll(!autoScroll)}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-[12px] font-semibold transition-all duration-200 ${
              autoScroll ? 'bg-[#2563EB] text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300'
            }`}
          >
            <ArrowDown className="w-3.5 h-3.5" />
            Auto-scroll
          </button>
          <button onClick={handleExport} className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-[12px] font-semibold bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 transition-all duration-200">
            <Download className="w-3.5 h-3.5" />
            CSV
          </button>
        </div>
      </div>

      {/* Data Table */}
      <div className="bg-white dark:bg-gray-800 rounded-[12px] border border-[#E5E7EB] dark:border-gray-700 shadow-[0_2px_4px_rgba(0,0,0,0.02)] overflow-hidden">
        <div ref={tableRef} className="overflow-auto" style={{ maxHeight: 'calc(100vh - 220px)' }}>
          <table className="w-full">
            <thead className="sticky top-0 z-10">
              <tr className="bg-gray-50 dark:bg-gray-900 border-b border-[#E5E7EB] dark:border-gray-700">
                {['Time', 'Node', 'Temp', 'Humidity', 'Rainfall', 'Soil', 'Tilt X', 'Tilt Y', 'Accel X', 'Accel Y', 'Risk', 'Status'].map((h) => (
                  <th key={h} className="px-3 py-2.5 text-left text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="font-mono text-[11px]">
              {filteredEntries.map((entry, idx) => (
                <tr key={`${entry.nodeId}-${entry.timestamp}-${idx}`} className="border-b border-gray-100 dark:border-gray-700 last:border-b-0 hover:bg-gray-50 dark:hover:bg-gray-750 transition-colors duration-100">
                  <td className="px-3 py-2 text-gray-500 dark:text-gray-400 whitespace-nowrap">{formatTime(entry.timestamp)}</td>
                  <td className="px-3 py-2 text-[#2563EB] font-semibold">{entry.nodeId}</td>
                  <td className="px-3 py-2 text-gray-700 dark:text-gray-300">{entry.temperature.toFixed(1)}</td>
                  <td className="px-3 py-2 text-gray-700 dark:text-gray-300">{entry.humidity.toFixed(1)}</td>
                  <td className="px-3 py-2 text-gray-700 dark:text-gray-300">{entry.rainfall.toFixed(1)}</td>
                  <td className="px-3 py-2 text-gray-700 dark:text-gray-300">{entry.soilMoisture.toFixed(1)}</td>
                  <td className="px-3 py-2 text-gray-700 dark:text-gray-300">{entry.tiltX.toFixed(2)}</td>
                  <td className="px-3 py-2 text-gray-700 dark:text-gray-300">{entry.tiltY.toFixed(2)}</td>
                  <td className="px-3 py-2 text-gray-700 dark:text-gray-300">{entry.accelerationX.toFixed(2)}</td>
                  <td className="px-3 py-2 text-gray-700 dark:text-gray-300">{entry.accelerationY.toFixed(2)}</td>
                  <td className="px-3 py-2 font-bold" style={{ color: getRiskColor(entry.riskCategory) }}>{entry.risk}%</td>
                  <td className="px-3 py-2">
                    <Badge label={entry.riskCategory} color={getRiskColor(entry.riskCategory)} size="sm" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
};

export default LiveDataPage;
