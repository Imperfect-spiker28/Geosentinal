import React, { useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, MapPin, Battery, Wifi, Cpu, Clock, Sun, Thermometer } from 'lucide-react';
import { useNodeStore } from '../stores/nodeStore';
import { useSensorData } from '../hooks/useSensorData';
import { Badge } from '../components/ui/Badge';
import { LiveIndicator } from '../components/ui/LiveIndicator';
import { formatRelativeTime, formatDateTime, getBatteryColor, getSignalColor, getSignalQuality } from '../utils/formatters';
import { RISK_COLORS } from '../data/mockNodes';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import type { RiskCategory, SensorKey } from '../data/types';

const SENSOR_CHART_CONFIG: { key: SensorKey; label: string; color: string; unit: string }[] = [
  { key: 'temperature', label: 'Temperature', color: '#22C55E', unit: '°C' },
  { key: 'humidity', label: 'Humidity', color: '#2563EB', unit: '%' },
  { key: 'rainfall', label: 'Rainfall', color: '#3B82F6', unit: 'mm' },
  { key: 'soilMoisture', label: 'Soil Moisture', color: '#84CC16', unit: '%' },
  { key: 'tiltX', label: 'Tilt X', color: '#8B5CF6', unit: '°' },
  { key: 'tiltY', label: 'Tilt Y', color: '#A855F7', unit: '°' },
  { key: 'accelerationX', label: 'Accel X', color: '#F59E0B', unit: 'g' },
  { key: 'accelerationY', label: 'Accel Y', color: '#F97316', unit: 'g' },
];

const NodeDetailPage: React.FC = () => {
  const { nodeId } = useParams<{ nodeId: string }>();
  const node = useNodeStore((s) => s.nodes.find((n) => n.id === nodeId));
  const { reading, stats, riskScore, history } = useSensorData(nodeId ?? '');

  const chartData = useMemo(() => {
    return history.slice(-60).map((r, i) => ({
      index: i,
      temperature: r.temperature,
      humidity: r.humidity,
      rainfall: r.rainfall,
      soilMoisture: r.soilMoisture,
      tiltX: r.tiltX,
      tiltY: r.tiltY,
      accelerationX: r.accelerationX,
      accelerationY: r.accelerationY,
    }));
  }, [history]);

  if (!node || !nodeId) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh]">
        <p className="text-gray-400 dark:text-gray-500 text-[14px]">Node not found</p>
        <Link to="/nodes" className="mt-2 text-[#2563EB] text-[13px] font-medium hover:underline">Back to Nodes</Link>
      </div>
    );
  }

  return (
    <>
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <Link to="/nodes" className="p-2 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-[20px] font-bold text-gray-800 dark:text-gray-100">{node.name}</h1>
            <Badge label={node.status} color={node.status === 'online' ? '#22C55E' : node.status === 'offline' ? '#6B7280' : '#FACC15'} />
            {node.status !== 'offline' && <LiveIndicator size="sm" />}
          </div>
          <p className="text-[13px] text-gray-500 dark:text-gray-400 mt-0.5 flex items-center gap-1">
            <MapPin className="w-3 h-3" /> {node.location} · {node.gps.lat.toFixed(4)}°N, {node.gps.lng.toFixed(4)}°E
          </p>
        </div>
        {riskScore && (
          <div className="text-right">
            <div className="text-[28px] font-bold" style={{ color: RISK_COLORS[riskScore.category as RiskCategory] }}>
              {riskScore.overall}%
            </div>
            <div className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">Risk Index</div>
          </div>
        )}
      </div>

      {/* Node Info Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3 mb-6">
        {[
          { icon: Battery, label: 'Battery', value: `${node.battery}%`, color: getBatteryColor(node.battery) },
          { icon: Wifi, label: 'Signal', value: `${node.signalRssi} dBm`, color: getSignalColor(node.signalRssi) },
          { icon: Wifi, label: 'Quality', value: getSignalQuality(node.signalRssi), color: getSignalColor(node.signalRssi) },
          { icon: Cpu, label: 'Firmware', value: node.firmware, color: '#3B82F6' },
          { icon: Clock, label: 'Interval', value: `${node.transmissionInterval}s`, color: '#6B7280' },
          { icon: Sun, label: 'Solar', value: node.solarCharging ? 'Charging' : 'Off', color: node.solarCharging ? '#22C55E' : '#6B7280' },
          { icon: Thermometer, label: 'Board Temp', value: `${node.nodeTemperature}°C`, color: '#F59E0B' },
          { icon: Clock, label: 'Last Sync', value: formatRelativeTime(node.lastSync), color: '#6B7280' },
        ].map((item) => (
          <div key={item.label} className="bg-white dark:bg-gray-800 rounded-[12px] border border-[#E5E7EB] dark:border-gray-700 shadow-[0_2px_4px_rgba(0,0,0,0.02)] p-3 flex flex-col items-center text-center">
            <item.icon className="w-4 h-4 mb-1.5" style={{ color: item.color }} />
            <span className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider">{item.label}</span>
            <span className="text-[13px] font-bold text-gray-800 dark:text-gray-200 mt-0.5">{item.value}</span>
          </div>
        ))}
      </div>

      {/* Device Info */}
      <div className="bg-white dark:bg-gray-800 rounded-[12px] border border-[#E5E7EB] dark:border-gray-700 shadow-[0_2px_4px_rgba(0,0,0,0.02)] p-5 mb-6">
        <h3 className="text-[14px] font-bold text-gray-800 dark:text-gray-100 mb-3">Device Information</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-[12px]">
          {[
            { label: 'Node ID', value: node.id },
            { label: 'Deployed', value: formatDateTime(new Date(node.deployedDate).getTime()) },
            { label: 'Health Score', value: `${node.healthScore}/100` },
            { label: 'Packet Loss', value: `${node.packetLoss}%` },
            { label: 'Uptime', value: `${Math.round(node.uptime / 24)} days` },
            { label: 'SNR', value: `${node.signalSnr} dB` },
            { label: 'Voltage', value: `${node.voltage.toFixed(2)}V` },
            { label: 'TX Interval', value: `${node.transmissionInterval}s` },
          ].map((item) => (
            <div key={item.label}>
              <span className="text-gray-400 dark:text-gray-500 font-semibold uppercase tracking-wider text-[10px]">{item.label}</span>
              <div className="text-gray-800 dark:text-gray-200 font-bold mt-0.5">{item.value}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Sensor Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {SENSOR_CHART_CONFIG.map((sensor) => (
          <div key={sensor.key} className="bg-white dark:bg-gray-800 rounded-[12px] border border-[#E5E7EB] dark:border-gray-700 shadow-[0_2px_4px_rgba(0,0,0,0.02)] p-4">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-[13px] font-bold text-gray-800 dark:text-gray-100">{sensor.label}</h4>
              <div className="flex items-center gap-2">
                {stats && (
                  <span className="text-[11px] text-gray-400 dark:text-gray-500">
                    Min: {stats[sensor.key].min.toFixed(1)} · Max: {stats[sensor.key].max.toFixed(1)} · Avg: {stats[sensor.key].avg.toFixed(1)}
                  </span>
                )}
                <span className="text-[13px] font-bold" style={{ color: sensor.color }}>
                  {reading ? (reading[sensor.key] as number).toFixed(2) : '—'} {sensor.unit}
                </span>
              </div>
            </div>
            <div style={{ height: 120 }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                  <defs>
                    <linearGradient id={`grad-${sensor.key}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={sensor.color} stopOpacity={0.15} />
                      <stop offset="95%" stopColor={sensor.color} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                  <XAxis dataKey="index" hide />
                  <YAxis tickLine={false} axisLine={false} stroke="#9CA3AF" style={{ fontSize: '9px' }} />
                  <Tooltip contentStyle={{ backgroundColor: '#fff', border: '1px solid #E5E7EB', borderRadius: '8px', fontSize: '11px' }} />
                  <Area type="monotone" dataKey={sensor.key} stroke={sensor.color} strokeWidth={1.5} fill={`url(#grad-${sensor.key})`} dot={false} isAnimationActive={false} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        ))}
      </div>
    </>
  );
};

export default NodeDetailPage;
