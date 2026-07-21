import React, { useMemo, useState, useEffect, useRef } from 'react';
import {
  ResponsiveContainer, AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  PieChart, Pie, Cell, RadarChart, Radar, PolarGrid,
  PolarAngleAxis, PolarRadiusAxis,
} from 'recharts';
import { useSensorStore } from '../stores/sensorStore';
import { useNodeStore } from '../stores/nodeStore';
import { useAlertStore } from '../stores/alertStore';
import { RISK_COLORS } from '../data/mockNodes';
import type { RiskCategory, SensorReading, SensorStats, SensorKey, RiskScore } from '../data/types';

/** Matches NodeSensorState from sensorStore without coupling */
interface AnalyticsNodeSnapshot {
  current: SensorReading;
  stats: Record<SensorKey, SensorStats>;
  riskScore: RiskScore;
  history: SensorReading[];
}

const CHART_CARD = 'bg-white dark:bg-gray-800 rounded-[12px] border border-[#E5E7EB] dark:border-gray-700 shadow-[0_2px_4px_rgba(0,0,0,0.02)] p-5';

const REFRESH_MS = 5000; // Throttle analytics charts to 5s to prevent excessive re-renders

const AnalyticsPage: React.FC = () => {
  // Throttled sensor data — snapshot every 5s instead of every tick
  const [sensorSnapshot, setSensorSnapshot] = useState<Record<string, AnalyticsNodeSnapshot>>(() => useSensorStore.getState().nodes);
  const intervalRef = useRef<ReturnType<typeof setInterval>>();

  useEffect(() => {
    intervalRef.current = setInterval(() => {
      setSensorSnapshot({ ...useSensorStore.getState().nodes });
    }, REFRESH_MS);
    return () => clearInterval(intervalRef.current);
  }, []);

  const sensorNodes = sensorSnapshot;
  const nodes = useNodeStore((s) => s.nodes);
  const alerts = useAlertStore((s) => s.alerts);

  // Risk distribution across nodes
  const riskDistribution = useMemo(() => {
    const dist: Record<RiskCategory, number> = { safe: 0, low: 0, moderate: 0, high: 0, critical: 0 };
    Object.values(sensorNodes).forEach((n) => {
      dist[n.riskScore.category] = (dist[n.riskScore.category] ?? 0) + 1;
    });
    return Object.entries(dist).map(([key, value]) => ({
      name: key.charAt(0).toUpperCase() + key.slice(1),
      value,
      color: RISK_COLORS[key as RiskCategory],
    }));
  }, [sensorNodes]);

  // Node uptime data
  const uptimeData = useMemo(() => {
    return nodes.map((n) => ({
      name: n.id.replace('NODE-', 'N'),
      uptime: Math.round((n.uptime / (n.uptime + 24)) * 100),
      health: n.healthScore,
    }));
  }, [nodes]);

  // Battery performance
  const batteryData = useMemo(() => {
    return nodes.map((n) => ({
      name: n.id.replace('NODE-', 'N'),
      battery: n.battery,
      voltage: n.voltage * 25, // scaled for chart
    }));
  }, [nodes]);

  // Communication reliability
  const commData = useMemo(() => {
    return nodes.map((n) => ({
      name: n.id.replace('NODE-', 'N'),
      signal: Math.abs(n.signalRssi),
      packetLoss: n.packetLoss,
      snr: n.signalSnr + 20, // offset for visibility
    }));
  }, [nodes]);

  // Alert distribution by severity
  const alertDist = useMemo(() => {
    const counts: Record<string, number> = {};
    alerts.forEach((a) => {
      counts[a.severity] = (counts[a.severity] ?? 0) + 1;
    });
    return Object.entries(counts).map(([key, value]) => ({
      name: key.charAt(0).toUpperCase() + key.slice(1),
      count: value,
    }));
  }, [alerts]);

  // Sensor health radar
  const sensorHealthRadar = useMemo(() => {
    const nodeState = sensorNodes['NODE-01'];
    if (!nodeState) return [];
    return [
      { sensor: 'Temp', health: nodeState.stats.temperature.health === 'good' ? 90 : 50 },
      { sensor: 'Humidity', health: nodeState.stats.humidity.health === 'good' ? 85 : 45 },
      { sensor: 'Rain', health: nodeState.stats.rainfall.health === 'good' ? 95 : 40 },
      { sensor: 'Soil', health: nodeState.stats.soilMoisture.health === 'good' ? 88 : 55 },
      { sensor: 'Tilt X', health: nodeState.stats.tiltX.health === 'good' ? 92 : 60 },
      { sensor: 'Tilt Y', health: nodeState.stats.tiltY.health === 'good' ? 90 : 58 },
      { sensor: 'Acc X', health: nodeState.stats.accelerationX.health === 'good' ? 94 : 65 },
      { sensor: 'Acc Y', health: nodeState.stats.accelerationY.health === 'good' ? 91 : 62 },
    ];
  }, [sensorNodes]);

  // Average sensor trends (last 30 readings across all nodes)
  const sensorTrend = useMemo(() => {
    const node1 = sensorNodes['NODE-01'];
    if (!node1) return [];
    return node1.history.slice(-30).map((r, i) => ({
      index: i,
      temperature: r.temperature,
      humidity: r.humidity,
      rainfall: r.rainfall,
      soilMoisture: r.soilMoisture,
    }));
  }, [sensorNodes]);

  return (
    <>
      <div className="mb-6">
        <h1 className="text-[20px] font-bold text-gray-800 dark:text-gray-100">Analytics</h1>
        <p className="text-[13px] text-gray-500 dark:text-gray-400 mt-0.5">
          System-wide insights and performance metrics
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
        {/* Risk Distribution */}
        <div className={CHART_CARD}>
          <h3 className="text-[14px] font-bold text-gray-800 dark:text-gray-100 mb-4">Risk Distribution</h3>
          <div style={{ height: 200 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={riskDistribution} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={70} innerRadius={40} paddingAngle={3}>
                  {riskDistribution.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ fontSize: '12px', borderRadius: '8px', border: '1px solid #E5E7EB' }} />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Node Uptime & Health */}
        <div className={CHART_CARD}>
          <h3 className="text-[14px] font-bold text-gray-800 dark:text-gray-100 mb-4">Node Uptime & Health</h3>
          <div style={{ height: 200 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={uptimeData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                <XAxis dataKey="name" tickLine={false} axisLine={false} style={{ fontSize: '10px' }} />
                <YAxis domain={[0, 100]} tickLine={false} axisLine={false} style={{ fontSize: '10px' }} />
                <Tooltip contentStyle={{ fontSize: '11px', borderRadius: '8px', border: '1px solid #E5E7EB' }} />
                <Bar dataKey="uptime" fill="#2563EB" radius={[4, 4, 0, 0]} name="Uptime %" />
                <Bar dataKey="health" fill="#22C55E" radius={[4, 4, 0, 0]} name="Health" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Battery Performance */}
        <div className={CHART_CARD}>
          <h3 className="text-[14px] font-bold text-gray-800 dark:text-gray-100 mb-4">Battery Performance</h3>
          <div style={{ height: 200 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={batteryData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                <XAxis dataKey="name" tickLine={false} axisLine={false} style={{ fontSize: '10px' }} />
                <YAxis domain={[0, 100]} tickLine={false} axisLine={false} style={{ fontSize: '10px' }} />
                <Tooltip contentStyle={{ fontSize: '11px', borderRadius: '8px', border: '1px solid #E5E7EB' }} />
                <Bar dataKey="battery" fill="#22C55E" radius={[4, 4, 0, 0]} name="Battery %" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Communication Reliability */}
        <div className={CHART_CARD}>
          <h3 className="text-[14px] font-bold text-gray-800 dark:text-gray-100 mb-4">Communication Metrics</h3>
          <div style={{ height: 200 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={commData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                <XAxis dataKey="name" tickLine={false} axisLine={false} style={{ fontSize: '10px' }} />
                <YAxis tickLine={false} axisLine={false} style={{ fontSize: '10px' }} />
                <Tooltip contentStyle={{ fontSize: '11px', borderRadius: '8px', border: '1px solid #E5E7EB' }} />
                <Bar dataKey="signal" fill="#3B82F6" radius={[4, 4, 0, 0]} name="Signal |dBm|" />
                <Bar dataKey="packetLoss" fill="#F97316" radius={[4, 4, 0, 0]} name="Pkt Loss %" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Alert Distribution */}
        <div className={CHART_CARD}>
          <h3 className="text-[14px] font-bold text-gray-800 dark:text-gray-100 mb-4">Alert Distribution</h3>
          <div style={{ height: 200 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={alertDist} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E5E7EB" />
                <XAxis type="number" tickLine={false} axisLine={false} style={{ fontSize: '10px' }} />
                <YAxis type="category" dataKey="name" tickLine={false} axisLine={false} style={{ fontSize: '10px' }} width={80} />
                <Tooltip contentStyle={{ fontSize: '11px', borderRadius: '8px', border: '1px solid #E5E7EB' }} />
                <Bar dataKey="count" fill="#8B5CF6" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Sensor Health Radar */}
        <div className={CHART_CARD}>
          <h3 className="text-[14px] font-bold text-gray-800 dark:text-gray-100 mb-4">Sensor Health (NODE-01)</h3>
          <div style={{ height: 200 }}>
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={sensorHealthRadar}>
                <PolarGrid stroke="#E5E7EB" />
                <PolarAngleAxis dataKey="sensor" style={{ fontSize: '9px' }} />
                <PolarRadiusAxis domain={[0, 100]} style={{ fontSize: '8px' }} />
                <Radar name="Health" dataKey="health" stroke="#2563EB" fill="#2563EB" fillOpacity={0.2} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Sensor Trends (full width) */}
        <div className={`${CHART_CARD} lg:col-span-2 xl:col-span-3`}>
          <h3 className="text-[14px] font-bold text-gray-800 dark:text-gray-100 mb-4">Sensor Trends</h3>
          <div style={{ height: 250 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sensorTrend} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                <defs>
                  <linearGradient id="gTemp" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#22C55E" stopOpacity={0.1} /><stop offset="95%" stopColor="#22C55E" stopOpacity={0} /></linearGradient>
                  <linearGradient id="gHum" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#2563EB" stopOpacity={0.1} /><stop offset="95%" stopColor="#2563EB" stopOpacity={0} /></linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                <XAxis dataKey="index" tickLine={false} axisLine={false} style={{ fontSize: '10px' }} />
                <YAxis tickLine={false} axisLine={false} style={{ fontSize: '10px' }} />
                <Tooltip contentStyle={{ fontSize: '11px', borderRadius: '8px', border: '1px solid #E5E7EB' }} />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Area type="monotone" dataKey="temperature" stroke="#22C55E" fill="url(#gTemp)" strokeWidth={1.5} dot={false} name="Temp °C" />
                <Area type="monotone" dataKey="humidity" stroke="#2563EB" fill="url(#gHum)" strokeWidth={1.5} dot={false} name="Humidity %" />
                <Area type="monotone" dataKey="rainfall" stroke="#3B82F6" fill="none" strokeWidth={1.5} dot={false} name="Rain mm" />
                <Area type="monotone" dataKey="soilMoisture" stroke="#84CC16" fill="none" strokeWidth={1.5} dot={false} name="Soil %" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </>
  );
};

export default AnalyticsPage;
