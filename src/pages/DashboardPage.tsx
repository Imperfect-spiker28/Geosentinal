import React, { useEffect, useMemo } from 'react';
import {
  Thermometer,
  Droplet,
  Sprout,
  CloudRain,
} from 'lucide-react';
import { StatusCard } from '../components/StatusCard';
import { SensorCard } from '../components/SensorCard';
import { RiskGauge } from '../components/RiskGauge';
import { RiskTrendChart } from '../components/RiskTrendChart';
import { useSensorStore } from '../stores/sensorStore';
import { RISK_COLORS } from '../data/mockNodes';
import type { RiskCategory } from '../data/types';

// Custom SVG Icons — preserved from original App.tsx
const TiltXIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <line x1="4" y1="18" x2="20" y2="18" />
    <path d="M6 18 L16 10" />
    <path d="M12 18 A 6 6 0 0 0 15.5 12" />
    <path d="M13.5 10.5 L16.5 9.5 L17 12.5" fill="currentColor" />
  </svg>
);

const TiltYIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <line x1="4" y1="18" x2="20" y2="18" />
    <path d="M18 18 L8 10" />
    <path d="M8.5 12 A 6 6 0 0 0 12 18" />
    <path d="M7 12.5 L7.5 9.5 L10.5 10.5" fill="currentColor" />
  </svg>
);

const AccelXIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <line x1="4" y1="20" x2="20" y2="20" />
    <path d="M8 20 L12 13 L16 20" />
    <circle cx="12" cy="10" r="3" />
    <path d="M16 10 L21 10 M19 7 L22 10 L19 13" />
  </svg>
);

const AccelYIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <line x1="4" y1="20" x2="20" y2="20" />
    <path d="M8 20 L12 13 L16 20" />
    <circle cx="12" cy="10" r="3" />
    <path d="M12 7 L12 2 M9 4.5 L12 1.5 L15 4.5" />
  </svg>
);

const DashboardPage: React.FC = () => {
  const startSimulation = useSensorStore((s) => s.startSimulation);
  const nodeState = useSensorStore((s) => s.nodes['NODE-01']);

  useEffect(() => {
    startSimulation();
  }, [startSimulation]);

  const reading = nodeState?.current;
  const stats = nodeState?.stats;
  const risk = nodeState?.riskScore;

  const riskColor = useMemo(() => {
    if (!risk) return RISK_COLORS.safe;
    return RISK_COLORS[risk.category as RiskCategory] ?? RISK_COLORS.safe;
  }, [risk]);

  const riskLabel = useMemo(() => {
    if (!risk) return 'Low Risk';
    const labels: Record<RiskCategory, string> = {
      safe: 'Safe',
      low: 'Low Risk',
      moderate: 'Moderate Risk',
      high: 'High Risk',
      critical: 'Critical',
    };
    return labels[risk.category] ?? 'Low Risk';
  }, [risk]);

  return (
    <>
      {/* Top Status Indicators panel — preserved from original */}
      <StatusCard />

      {/* Live Sensor Data Section — preserved structure, now with live data */}
      <section className="mt-6">
        <h2 className="text-[16px] font-bold text-gray-800 dark:text-gray-100 mb-4 tracking-tight">
          Live Sensor Data
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-[18px]">
          <SensorCard
            label="Temperature"
            value={reading ? reading.temperature.toFixed(1) : '0'}
            unit="°C"
            icon={Thermometer}
            iconColorClass="text-[#22C55E]"
            iconBgClass="bg-green-50 dark:bg-green-950"
            stats={stats?.temperature}
            color="#22C55E"
          />
          <SensorCard
            label="Humidity"
            value={reading ? reading.humidity.toFixed(1) : '0'}
            unit="%"
            icon={Droplet}
            iconColorClass="text-[#2563EB]"
            iconBgClass="bg-blue-50 dark:bg-blue-950"
            stats={stats?.humidity}
            color="#2563EB"
          />
          <SensorCard
            label="Soil Moisture"
            value={reading ? reading.soilMoisture.toFixed(1) : '0'}
            unit="%"
            icon={Sprout}
            iconColorClass="text-[#22C55E]"
            iconBgClass="bg-green-50 dark:bg-green-950"
            stats={stats?.soilMoisture}
            color="#22C55E"
          />
          <SensorCard
            label="Rainfall"
            value={reading ? reading.rainfall.toFixed(1) : '0'}
            unit="mm"
            icon={CloudRain}
            iconColorClass="text-[#2563EB]"
            iconBgClass="bg-blue-50 dark:bg-blue-950"
            stats={stats?.rainfall}
            color="#2563EB"
          />
          <SensorCard
            label="Tilt (X)"
            value={reading ? reading.tiltX.toFixed(2) : '0.00'}
            unit="°"
            icon={TiltXIcon as React.ComponentType<{ className?: string; strokeWidth?: number }>}
            iconColorClass="text-[#8B5CF6]"
            iconBgClass="bg-purple-50 dark:bg-purple-950"
            stats={stats?.tiltX}
            color="#8B5CF6"
          />
          <SensorCard
            label="Tilt (Y)"
            value={reading ? reading.tiltY.toFixed(2) : '0.00'}
            unit="°"
            icon={TiltYIcon as React.ComponentType<{ className?: string; strokeWidth?: number }>}
            iconColorClass="text-[#8B5CF6]"
            iconBgClass="bg-purple-50 dark:bg-purple-950"
            stats={stats?.tiltY}
            color="#8B5CF6"
          />
          <SensorCard
            label="Acceleration (X)"
            value={reading ? reading.accelerationX.toFixed(2) : '0.00'}
            unit="g"
            icon={AccelXIcon as React.ComponentType<{ className?: string; strokeWidth?: number }>}
            iconColorClass="text-[#F59E0B]"
            iconBgClass="bg-amber-50 dark:bg-amber-950"
            stats={stats?.accelerationX}
            color="#F59E0B"
          />
          <SensorCard
            label="Acceleration (Y)"
            value={reading ? reading.accelerationY.toFixed(2) : '0.00'}
            unit="g"
            icon={AccelYIcon as React.ComponentType<{ className?: string; strokeWidth?: number }>}
            iconColorClass="text-[#F59E0B]"
            iconBgClass="bg-amber-50 dark:bg-amber-950"
            stats={stats?.accelerationY}
            color="#F59E0B"
          />
        </div>
      </section>

      {/* Bottom charts & analytical panels — preserved layout */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
        <RiskGauge
          progress={risk?.overall ?? 0}
          statusText={riskLabel}
          color={riskColor}
          contributions={risk?.contributions}
          confidence={risk?.confidence}
          lastCalculated={risk?.lastCalculated}
        />
        <RiskTrendChart nodeId="NODE-01" />
      </section>
    </>
  );
};

export default DashboardPage;
