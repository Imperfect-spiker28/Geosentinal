import React from 'react';
import { 
  LayoutDashboard, 
  Network, 
  Database, 
  Bell, 
  History, 
  BarChart2, 
  Settings 
} from 'lucide-react';

interface SidebarProps {
  activeItem?: string;
  onSelectItem?: (item: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeItem = 'Dashboard', onSelectItem }) => {
  const navItems = [
    { name: 'Dashboard', icon: LayoutDashboard },
    { name: 'Nodes', icon: Network },
    { name: 'Live Data', icon: Database },
    { name: 'Alerts', icon: Bell },
    { name: 'History', icon: History },
    { name: 'Analytics', icon: BarChart2 },
    { name: 'Settings', icon: Settings },
  ];

  return (
    <aside className="w-[250px] min-w-[250px] bg-[#111827] text-white flex flex-col h-screen fixed left-0 top-0 z-10 border-r border-[#1f2937]">
      {/* Sidebar Header */}
      <div className="h-[76px] flex items-center px-6 border-b border-[#1f2937]">
        <h1 className="text-[15px] font-bold tracking-wider text-white uppercase select-none">
          GEOSENTINEL DASHBOARD
        </h1>
      </div>

      {/* Navigation List */}
      <nav className="flex-1 py-6 px-4 space-y-1.5 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = item.name === activeItem;

          return (
            <button
              key={item.name}
              onClick={() => onSelectItem?.(item.name)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-[14px] font-medium transition-all duration-200 group ${
                isActive
                  ? 'bg-[#2563EB] text-white'
                  : 'text-gray-400 hover:text-white hover:bg-gray-800'
              }`}
            >
              <Icon 
                className={`w-[18px] h-[18px] transition-colors duration-200 ${
                  isActive ? 'text-white' : 'text-gray-400 group-hover:text-white'
                }`} 
                strokeWidth={1.75}
              />
              <span>{item.name}</span>
            </button>
          );
        })}
      </nav>
    </aside>
  );
};
