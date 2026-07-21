import React, { useState, useCallback } from 'react';
import { Save, RotateCcw } from 'lucide-react';
import { useSettingsStore } from '../stores/settingsStore';
import { useTheme } from '../contexts/ThemeContext';
import { Tabs } from '../components/ui/Tabs';
import type { RiskThresholds } from '../data/types';

const TABS = [
  { key: 'general', label: 'General' },
  { key: 'thresholds', label: 'Risk Thresholds' },
  { key: 'notifications', label: 'Notifications' },
  { key: 'api', label: 'API Config' },
  { key: 'about', label: 'About' },
];

const CARD = 'bg-white dark:bg-gray-800 rounded-[12px] border border-[#E5E7EB] dark:border-gray-700 shadow-[0_2px_4px_rgba(0,0,0,0.02)] p-5';
const LABEL = 'text-[12px] font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5';
const INPUT = 'w-full px-3 py-2 text-[13px] font-medium bg-white dark:bg-gray-900 border border-[#E5E7EB] dark:border-gray-700 rounded-lg text-gray-800 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30 focus:border-[#2563EB] transition-all duration-200';

const SettingsPage: React.FC = () => {
  const { settings, updateSettings, updateThreshold, updateNotification, updateApi, resetSettings } = useSettingsStore();
  const { theme, setTheme } = useTheme();
  const [activeTab, setActiveTab] = useState('general');
  const [saved, setSaved] = useState(false);

  const handleSave = useCallback(() => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }, []);

  const handleThemeChange = useCallback((value: string) => {
    if (value === 'light' || value === 'dark') {
      setTheme(value);
      updateSettings({ theme: value });
    }
  }, [setTheme, updateSettings]);

  return (
    <>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-[20px] font-bold text-gray-800 dark:text-gray-100">Settings</h1>
        <div className="flex items-center gap-2">
          <button onClick={resetSettings} className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-[12px] font-semibold bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 transition-all duration-200">
            <RotateCcw className="w-3.5 h-3.5" />Reset
          </button>
          <button onClick={handleSave} className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-[12px] font-semibold bg-[#2563EB] text-white hover:bg-blue-600 transition-all duration-200">
            <Save className="w-3.5 h-3.5" />{saved ? 'Saved!' : 'Save'}
          </button>
        </div>
      </div>

      <Tabs tabs={TABS} activeTab={activeTab} onTabChange={setActiveTab} className="mb-6" />

      {/* General */}
      {activeTab === 'general' && (
        <div className={CARD}>
          <h3 className="text-[14px] font-bold text-gray-800 dark:text-gray-100 mb-4">General Settings</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={LABEL}>Theme</label>
              <select value={theme} onChange={(e) => handleThemeChange(e.target.value)} className={INPUT}>
                <option value="light">Light</option>
                <option value="dark">Dark</option>
              </select>
            </div>
            <div>
              <label className={LABEL}>Language</label>
              <select value={settings.language} onChange={(e) => updateSettings({ language: e.target.value })} className={INPUT}>
                <option value="en">English</option>
                <option value="hi">Hindi</option>
                <option value="ml">Malayalam</option>
              </select>
            </div>
            <div>
              <label className={LABEL}>Timezone</label>
              <select value={settings.timezone} onChange={(e) => updateSettings({ timezone: e.target.value })} className={INPUT}>
                <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
                <option value="UTC">UTC</option>
              </select>
            </div>
            <div>
              <label className={LABEL}>Refresh Rate (ms)</label>
              <input type="number" value={settings.refreshRate} onChange={(e) => updateSettings({ refreshRate: Number(e.target.value) })} className={INPUT} min={500} max={10000} step={100} />
            </div>
          </div>
        </div>
      )}

      {/* Risk Thresholds */}
      {activeTab === 'thresholds' && (
        <div className={CARD}>
          <h3 className="text-[14px] font-bold text-gray-800 dark:text-gray-100 mb-4">Risk Thresholds</h3>
          <p className="text-[12px] text-gray-500 dark:text-gray-400 mb-4">Configure the risk score boundaries for each category.</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {(Object.entries(settings.riskThresholds) as [keyof RiskThresholds, number][]).map(([key, value]) => (
              <div key={key}>
                <label className={LABEL}>{key.charAt(0).toUpperCase() + key.slice(1)}</label>
                <input type="number" value={value} onChange={(e) => updateThreshold(key, Number(e.target.value))} className={INPUT} min={0} max={100} />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Notifications */}
      {activeTab === 'notifications' && (
        <div className={CARD}>
          <h3 className="text-[14px] font-bold text-gray-800 dark:text-gray-100 mb-4">Notification Channels</h3>
          <div className="space-y-3">
            {(Object.entries(settings.notifications) as [keyof typeof settings.notifications, boolean][]).map(([key, enabled]) => (
              <div key={key} className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-gray-700 last:border-b-0">
                <span className="text-[13px] font-medium text-gray-700 dark:text-gray-200 capitalize">{key.replace(/([A-Z])/g, ' $1')}</span>
                <button
                  onClick={() => updateNotification(key, !enabled)}
                  className={`relative w-10 h-5 rounded-full transition-colors duration-200 ${enabled ? 'bg-[#2563EB]' : 'bg-gray-300 dark:bg-gray-600'}`}
                >
                  <span className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full transition-transform duration-200 ${enabled ? 'translate-x-5' : ''}`} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* API Config */}
      {activeTab === 'api' && (
        <div className={CARD}>
          <h3 className="text-[14px] font-bold text-gray-800 dark:text-gray-100 mb-4">API Configuration</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={LABEL}>FastAPI URL</label>
              <input type="text" value={settings.api.fastApiUrl} onChange={(e) => updateApi({ fastApiUrl: e.target.value })} className={INPUT} />
            </div>
            <div>
              <label className={LABEL}>WebSocket URL</label>
              <input type="text" value={settings.api.websocketUrl} onChange={(e) => updateApi({ websocketUrl: e.target.value })} className={INPUT} />
            </div>
            <div>
              <label className={LABEL}>Supabase URL</label>
              <input type="text" value={settings.api.supabaseUrl} onChange={(e) => updateApi({ supabaseUrl: e.target.value })} className={INPUT} placeholder="https://your-project.supabase.co" />
            </div>
            <div>
              <label className={LABEL}>Supabase Key</label>
              <input type="password" value={settings.api.supabaseKey} onChange={(e) => updateApi({ supabaseKey: e.target.value })} className={INPUT} placeholder="anon key" />
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between py-2">
            <span className="text-[13px] font-medium text-gray-700 dark:text-gray-200">Use Mock Data</span>
            <button
              onClick={() => updateApi({ useMockData: !settings.api.useMockData })}
              className={`relative w-10 h-5 rounded-full transition-colors duration-200 ${settings.api.useMockData ? 'bg-[#22C55E]' : 'bg-gray-300 dark:bg-gray-600'}`}
            >
              <span className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full transition-transform duration-200 ${settings.api.useMockData ? 'translate-x-5' : ''}`} />
            </button>
          </div>
        </div>
      )}

      {/* About */}
      {activeTab === 'about' && (
        <div className={CARD}>
          <h3 className="text-[14px] font-bold text-gray-800 dark:text-gray-100 mb-4">About GeoSentinel</h3>
          <div className="space-y-2 text-[13px] text-gray-600 dark:text-gray-300">
            <p><strong>Version:</strong> 2.0.0</p>
            <p><strong>Platform:</strong> React {React.version} + TypeScript + Vite</p>
            <p><strong>Purpose:</strong> Landslide Early Warning System</p>
            <p><strong>Region:</strong> Western Ghats, Kerala, India</p>
            <p><strong>Sensors:</strong> ESP32 + LoRa (SX1276)</p>
            <p><strong>Backend:</strong> FastAPI + Supabase (prepared)</p>
            <p><strong>License:</strong> Academic Research Project</p>
          </div>
        </div>
      )}
    </>
  );
};

export default SettingsPage;
