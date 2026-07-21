import React, { useState, useMemo, useCallback } from 'react';
import { Download } from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import { formatTime, toCSV, downloadFile } from '../utils/formatters';
import { useSensorStore } from '../stores/sensorStore';
import { useNodeStore } from '../stores/nodeStore';
import type { SensorKey } from '../data/types';

const SENSOR_OPTIONS: { key: SensorKey; label: string; color: string; unit: string }[] = [
  { key: 'temperature', label: 'Temperature', color: '#22C55E', unit: '°C' },
  { key: 'humidity', label: 'Humidity', color: '#2563EB', unit: '%' },
  { key: 'rainfall', label: 'Rainfall', color: '#3B82F6', unit: 'mm' },
  { key: 'soilMoisture', label: 'Soil Moisture', color: '#84CC16', unit: '%' },
  { key: 'tiltX', label: 'Tilt X', color: '#8B5CF6', unit: '°' },
  { key: 'tiltY', label: 'Tilt Y', color: '#A855F7', unit: '°' },
  { key: 'accelerationX', label: 'Accel X', color: '#F59E0B', unit: 'g' },
  { key: 'accelerationY', label: 'Accel Y', color: '#F97316', unit: 'g' },
];

const HistoryPage: React.FC = () => {
  const nodes = useNodeStore((s) => s.nodes);
  const sensorNodes = useSensorStore((s) => s.nodes);

  const [selectedNode, setSelectedNode] = useState(nodes[0]?.id ?? '');
  const [selectedSensor, setSelectedSensor] = useState<SensorKey>('temperature');

  const nodeHistory = useMemo(() => {
    const state = sensorNodes[selectedNode];
    if (!state) return [];
    return state.history;
  }, [sensorNodes, selectedNode]);

  const chartData = useMemo(() => {
    return nodeHistory.slice(-300).map((r, i) => ({
      index: i,
      time: formatTime(r.timestamp),
      value: r[selectedSensor] as number,
    }));
  }, [nodeHistory, selectedSensor]);

  const sensorCfg = SENSOR_OPTIONS.find((s) => s.key === selectedSensor);

  const filteredHistory = useMemo(() => {
    return nodeHistory.slice(-100);
  }, [nodeHistory]);

  const handleExport = useCallback(() => {
    const headers = ['Timestamp', 'Node', 'Temperature', 'Humidity', 'Rainfall', 'Soil Moisture', 'Tilt X', 'Tilt Y', 'Accel X', 'Accel Y'];
    const rows = filteredHistory.map((r) => [
      formatTime(r.timestamp), r.nodeId,
      r.temperature.toFixed(1), r.humidity.toFixed(1), r.rainfall.toFixed(1), r.soilMoisture.toFixed(1),
      r.tiltX.toFixed(2), r.tiltY.toFixed(2), r.accelerationX.toFixed(2), r.accelerationY.toFixed(2),
    ]);
    downloadFile(toCSV(headers, rows), `geosentinel_history_${selectedNode}_${Date.now()}.csv`);
  }, [filteredHistory, selectedNode]);

  return (
    <>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-[20px] font-bold text-gray-800 dark:text-gray-100">History</h1>
          <p className="text-[13px] text-gray-500 dark:text-gray-400 mt-0.5">{nodeHistory.length} records for {selectedNode}</p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={selectedNode}
            onChange={(e) => setSelectedNode(e.target.value)}
            className="px-3 py-2 text-[12px] font-semibold bg-white dark:bg-gray-800 border border-[#E5E7EB] dark:border-gray-700 rounded-lg text-gray-700 dark:text-gray-300"
          >
            {nodes.map((n) => (
              <option key={n.id} value={n.id}>{n.id} — {n.name}</option>
            ))}
          </select>
          <button onClick={handleExport} className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-[12px] font-semibold bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 transition-all duration-200">
            <Download className="w-3.5 h-3.5" />Export CSV
          </button>
        </div>
      </div>

      {/* Sensor Selector */}
      <div className="flex flex-wrap gap-2 mb-4">
        {SENSOR_OPTIONS.map((s) => (
          <button
            key={s.key}
            onClick={() => setSelectedSensor(s.key)}
            className={`px-3 py-1.5 text-[11px] font-semibold rounded-md transition-all duration-200 ${
              selectedSensor === s.key
                ? 'text-white shadow-sm'
                : 'bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400 hover:text-gray-700'
            }`}
            style={selectedSensor === s.key ? { backgroundColor: s.color } : {}}
          >
            {s.label}
          </button>
        ))}
      </div>

      {/* Historical Chart */}
      <div className="bg-white dark:bg-gray-800 rounded-[12px] border border-[#E5E7EB] dark:border-gray-700 shadow-[0_2px_4px_rgba(0,0,0,0.02)] p-6 mb-6">
        <h3 className="text-[14px] font-bold text-gray-800 dark:text-gray-100 mb-4">
          {sensorCfg?.label ?? 'Sensor'} History — {selectedNode}
        </h3>
        <div style={{ height: 280 }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
              <defs>
                <linearGradient id="histGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={sensorCfg?.color ?? '#2563EB'} stopOpacity={0.15} />
                  <stop offset="95%" stopColor={sensorCfg?.color ?? '#2563EB'} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
              <XAxis dataKey="time" tickLine={false} axisLine={false} stroke="#9CA3AF" style={{ fontSize: '10px', fontWeight: 600 }} interval="preserveStartEnd" />
              <YAxis tickLine={false} axisLine={false} stroke="#9CA3AF" style={{ fontSize: '10px', fontWeight: 600 }} />
              <Tooltip contentStyle={{ backgroundColor: '#fff', border: '1px solid #E5E7EB', borderRadius: '8px', fontSize: '12px' }} />
              <Area type="monotone" dataKey="value" stroke={sensorCfg?.color ?? '#2563EB'} strokeWidth={2} fill="url(#histGrad)" dot={false} isAnimationActive={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Data Table */}
      <div className="bg-white dark:bg-gray-800 rounded-[12px] border border-[#E5E7EB] dark:border-gray-700 shadow-[0_2px_4px_rgba(0,0,0,0.02)] overflow-hidden">
        <div className="overflow-auto" style={{ maxHeight: '400px' }}>
          <table className="w-full">
            <thead className="sticky top-0 z-10">
              <tr className="bg-gray-50 dark:bg-gray-900 border-b border-[#E5E7EB] dark:border-gray-700">
                {['Time', 'Temp', 'Humidity', 'Rain', 'Soil', 'Tilt X', 'Tilt Y', 'Acc X', 'Acc Y'].map((h) => (
                  <th key={h} className="px-3 py-2.5 text-left text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="font-mono text-[11px]">
              {filteredHistory.slice().reverse().map((r, i) => (
                <tr key={`${r.timestamp}-${i}`} className="border-b border-gray-100 dark:border-gray-700 last:border-b-0 hover:bg-gray-50 dark:hover:bg-gray-750 transition-colors duration-100">
                  <td className="px-3 py-2 text-gray-500 dark:text-gray-400 whitespace-nowrap">{formatTime(r.timestamp)}</td>
                  <td className="px-3 py-2 text-gray-700 dark:text-gray-300">{r.temperature.toFixed(1)}</td>
                  <td className="px-3 py-2 text-gray-700 dark:text-gray-300">{r.humidity.toFixed(1)}</td>
                  <td className="px-3 py-2 text-gray-700 dark:text-gray-300">{r.rainfall.toFixed(1)}</td>
                  <td className="px-3 py-2 text-gray-700 dark:text-gray-300">{r.soilMoisture.toFixed(1)}</td>
                  <td className="px-3 py-2 text-gray-700 dark:text-gray-300">{r.tiltX.toFixed(2)}</td>
                  <td className="px-3 py-2 text-gray-700 dark:text-gray-300">{r.tiltY.toFixed(2)}</td>
                  <td className="px-3 py-2 text-gray-700 dark:text-gray-300">{r.accelerationX.toFixed(2)}</td>
                  <td className="px-3 py-2 text-gray-700 dark:text-gray-300">{r.accelerationY.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
};

export default HistoryPage;
