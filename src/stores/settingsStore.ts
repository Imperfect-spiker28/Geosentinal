import { create } from 'zustand';
import type { AppSettings } from '../data/types';

const DEFAULT_SETTINGS: AppSettings = {
  theme: 'light',
  language: 'en',
  timezone: 'Asia/Kolkata',
  refreshRate: 1000,
  riskThresholds: {
    safe: 20,
    low: 30,
    moderate: 60,
    high: 80,
    critical: 100,
  },
  notifications: {
    email: true,
    sms: false,
    whatsapp: false,
    telegram: false,
    desktop: true,
    browser: true,
    soundEnabled: false,
  },
  api: {
    fastApiUrl: 'http://localhost:8000',
    websocketUrl: 'ws://localhost:8000/ws',
    supabaseUrl: '',
    supabaseKey: '',
    useMockData: true,
  },
};

interface SettingsStoreState {
  settings: AppSettings;
  updateSettings: (updates: Partial<AppSettings>) => void;
  updateThreshold: (key: keyof AppSettings['riskThresholds'], value: number) => void;
  updateNotification: (key: keyof AppSettings['notifications'], value: boolean) => void;
  updateApi: (updates: Partial<AppSettings['api']>) => void;
  resetSettings: () => void;
}

export const useSettingsStore = create<SettingsStoreState>((set) => ({
  settings: { ...DEFAULT_SETTINGS },

  updateSettings: (updates) => {
    set((s) => ({ settings: { ...s.settings, ...updates } }));
  },

  updateThreshold: (key, value) => {
    set((s) => ({
      settings: {
        ...s.settings,
        riskThresholds: { ...s.settings.riskThresholds, [key]: value },
      },
    }));
  },

  updateNotification: (key, value) => {
    set((s) => ({
      settings: {
        ...s.settings,
        notifications: { ...s.settings.notifications, [key]: value },
      },
    }));
  },

  updateApi: (updates) => {
    set((s) => ({
      settings: {
        ...s.settings,
        api: { ...s.settings.api, ...updates },
      },
    }));
  },

  resetSettings: () => {
    set({ settings: { ...DEFAULT_SETTINGS } });
  },
}));
