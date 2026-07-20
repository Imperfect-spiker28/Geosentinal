import React from 'react';
import { 
  Thermometer, 
  Droplet, 
  Sprout, 
  CloudRain 
} from 'lucide-react';
import { Sidebar } from './components/Sidebar';
import { StatusCard } from './components/StatusCard';
import { SensorCard } from './components/SensorCard';
import { RiskGauge } from './components/RiskGauge';
import { RiskTrendChart } from './components/RiskTrendChart';

// Custom SVG Icons for Tilt and Acceleration to match mock layout precisely
const TiltXIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    {...props}
  >
    <line x1="4" y1="18" x2="20" y2="18" />
    <path d="M6 18 L16 10" />
    <path d="M12 18 A 6 6 0 0 0 15.5 12" />
    <path d="M13.5 10.5 L16.5 9.5 L17 12.5" fill="currentColor" />
  </svg>
);

const TiltYIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    {...props}
  >
    <line x1="4" y1="18" x2="20" y2="18" />
    <path d="M18 18 L8 10" />
    <path d="M8.5 12 A 6 6 0 0 0 12 18" />
    <path d="M7 12.5 L7.5 9.5 L10.5 10.5" fill="currentColor" />
  </svg>
);

const AccelXIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    {...props}
  >
    <line x1="4" y1="20" x2="20" y2="20" />
    <path d="M8 20 L12 13 L16 20" />
    <circle cx="12" cy="10" r="3" />
    <path d="M16 10 L21 10 M19 7 L22 10 L19 13" />
  </svg>
);

const AccelYIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    {...props}
  >
    <line x1="4" y1="20" x2="20" y2="20" />
    <path d="M8 20 L12 13 L16 20" />
    <circle cx="12" cy="10" r="3" />
    <path d="M12 7 L12 2 M9 4.5 L12 1.5 L15 4.5" />
  </svg>
);

function App() {
  const [activeItem, setActiveItem] = React.useState('Dashboard');

  return (
    <div className="flex min-h-screen bg-[#F6F8FB]">
      {/* Sidebar Navigation */}
      <Sidebar activeItem={activeItem} onSelectItem={setActiveItem} />

      {activeItem === 'Dashboard' ? (
        /* Main Dashboard Panel */
        <main className="flex-1 ml-[250px] p-6 max-w-[1600px] overflow-hidden">
          {/* Top Status Indicators panel */}
          <StatusCard />

          {/* Live Sensor Data Section */}
          <section className="mt-6">
            <h2 className="text-[16px] font-bold text-gray-800 mb-4 tracking-tight">
              Live Sensor Data
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-[18px]">
              <SensorCard
                label="Temperature"
                value="0"
                unit="°C"
                icon={Thermometer}
                iconColorClass="text-[#22C55E]"
                iconBgClass="bg-green-50"
              />
              <SensorCard
                label="Humidity"
                value="0"
                unit="%"
                icon={Droplet}
                iconColorClass="text-[#2563EB]"
                iconBgClass="bg-blue-50"
              />
              <SensorCard
                label="Soil Moisture"
                value="0"
                unit="%"
                icon={Sprout}
                iconColorClass="text-[#22C55E]"
                iconBgClass="bg-green-50"
              />
              <SensorCard
                label="Rainfall"
                value="0"
                unit="mm"
                icon={CloudRain}
                iconColorClass="text-[#2563EB]"
                iconBgClass="bg-blue-50"
              />
              <SensorCard
                label="Tilt (X)"
                value="0.00"
                unit="°"
                icon={TiltXIcon as any}
                iconColorClass="text-[#8B5CF6]"
                iconBgClass="bg-purple-50"
              />
              <SensorCard
                label="Tilt (Y)"
                value="0.00"
                unit="°"
                icon={TiltYIcon as any}
                iconColorClass="text-[#8B5CF6]"
                iconBgClass="bg-purple-50"
              />
              <SensorCard
                label="Acceleration (X)"
                value="0.00"
                unit="g"
                icon={AccelXIcon as any}
                iconColorClass="text-[#F59E0B]"
                iconBgClass="bg-amber-50"
              />
              <SensorCard
                label="Acceleration (Y)"
                value="0.00"
                unit="g"
                icon={AccelYIcon as any}
                iconColorClass="text-[#F59E0B]"
                iconBgClass="bg-amber-50"
              />
            </div>
          </section>

          {/* Bottom charts & analytical panels */}
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
            <RiskGauge progress={0} statusText="Low Risk" color="#22C55E" />
            <RiskTrendChart />
          </section>
        </main>
      ) : (
        <main className="flex-1 ml-[250px] p-6 max-w-[1600px] overflow-hidden">
          {/* Blank page content */}
        </main>
      )}
    </div>
  );
}

export default App;
