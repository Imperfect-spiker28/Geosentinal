import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Network, 
  Database, 
  Bell, 
  History, 
  BarChart2, 
  Settings 
} from 'lucide-react';
import { useAlertStore } from '../stores/alertStore';

interface SidebarProps {
  onNavigate?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ onNavigate }) => {
  const unreadCount = useAlertStore((s) => s.unreadCount);

  const navItems = [
    { name: 'Dashboard', icon: LayoutDashboard, path: '/' },
    { name: 'Nodes', icon: Network, path: '/nodes' },
    { name: 'Live Data', icon: Database, path: '/live-data' },
    { name: 'Alerts', icon: Bell, path: '/alerts', badge: unreadCount > 0 ? unreadCount : undefined },
    { name: 'History', icon: History, path: '/history' },
    { name: 'Analytics', icon: BarChart2, path: '/analytics' },
    { name: 'Settings', icon: Settings, path: '/settings' },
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

          return (
            <NavLink
              key={item.name}
              to={item.path}
              end={item.path === '/'}
              onClick={onNavigate}
              className={({ isActive }) =>
                `w-full flex items-center gap-3 px-4 py-3 rounded-lg text-[14px] font-medium transition-all duration-200 group ${
                  isActive
                    ? 'bg-[#2563EB] text-white'
                    : 'text-gray-400 hover:text-white hover:bg-gray-800'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon 
                    className={`w-[18px] h-[18px] transition-colors duration-200 ${
                      isActive ? 'text-white' : 'text-gray-400 group-hover:text-white'
                    }`} 
                    strokeWidth={1.75}
                  />
                  <span className="flex-1">{item.name}</span>
                  {item.badge !== undefined && (
                    <span className="ml-auto bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center">
                      {item.badge > 9 ? '9+' : item.badge}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Bottom section */}
      <div className="px-4 py-4 border-t border-[#1f2937]">
        <div className="flex items-center gap-3 px-4 py-2">
          <div className="w-8 h-8 rounded-full bg-[#2563EB] flex items-center justify-center text-[12px] font-bold text-white">
            A
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-[12px] font-semibold text-white truncate">Admin</div>
            <div className="text-[10px] text-gray-400 truncate">admin@geosentinel.io</div>
          </div>
        </div>
      </div>
    </aside>
  );
};
