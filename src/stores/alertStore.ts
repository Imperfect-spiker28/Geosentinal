import { create } from 'zustand';
import type { Alert, AlertSeverity } from '../data/types';
import { MOCK_ALERTS, generateAlertId, ALERT_SEVERITY_CONFIG } from '../data/mockAlerts';

const COOLDOWN_MS = 60_000; // 60s cooldown between same-type alerts per node

interface AlertStoreState {
  alerts: Alert[];
  unreadCount: number;

  // Actions
  addAlert: (alert: Omit<Alert, 'id' | 'cooldownUntil'>) => boolean;
  acknowledgeAlert: (alertId: string, user: string) => void;
  resolveAlert: (alertId: string) => void;
  assignAlert: (alertId: string, assignee: string) => void;
  escalateAlert: (alertId: string, newSeverity: AlertSeverity) => void;
  clearResolved: () => void;
  markAllRead: () => void;

  // Queries
  getActiveAlerts: () => Alert[];
  getAlertsByNode: (nodeId: string) => Alert[];
  getAlertsBySeverity: (severity: AlertSeverity) => Alert[];
}

export const useAlertStore = create<AlertStoreState>((set, get) => ({
  alerts: [...MOCK_ALERTS],
  unreadCount: MOCK_ALERTS.filter((a) => !a.acknowledgedBy).length,

  addAlert: (alertData) => {
    const state = get();
    const now = Date.now();

    // Check cooldown — no duplicates for same node + category within cooldown
    const duplicate = state.alerts.find(
      (a) =>
        a.nodeId === alertData.nodeId &&
        a.category === alertData.category &&
        !a.resolved &&
        a.cooldownUntil > now
    );
    if (duplicate) return false;

    const alert: Alert = {
      ...alertData,
      id: generateAlertId(),
      cooldownUntil: now + COOLDOWN_MS,
    };

    set((s) => ({
      alerts: [alert, ...s.alerts],
      unreadCount: s.unreadCount + 1,
    }));
    return true;
  },

  acknowledgeAlert: (alertId, user) => {
    set((s) => ({
      alerts: s.alerts.map((a) =>
        a.id === alertId
          ? { ...a, acknowledgedBy: user, acknowledgedAt: Date.now() }
          : a
      ),
      unreadCount: Math.max(0, s.unreadCount - 1),
    }));
  },

  resolveAlert: (alertId) => {
    set((s) => ({
      alerts: s.alerts.map((a) =>
        a.id === alertId
          ? { ...a, resolved: true, resolvedAt: Date.now() }
          : a
      ),
    }));
  },

  assignAlert: (alertId, assignee) => {
    set((s) => ({
      alerts: s.alerts.map((a) =>
        a.id === alertId ? { ...a, assignedTo: assignee } : a
      ),
    }));
  },

  escalateAlert: (alertId, newSeverity) => {
    set((s) => ({
      alerts: s.alerts.map((a) =>
        a.id === alertId
          ? { ...a, severity: newSeverity, escalatedFrom: a.severity }
          : a
      ),
    }));
  },

  clearResolved: () => {
    set((s) => ({
      alerts: s.alerts.filter((a) => !a.resolved),
    }));
  },

  markAllRead: () => {
    set({ unreadCount: 0 });
  },

  getActiveAlerts: () => {
    return get().alerts.filter((a) => !a.resolved);
  },

  getAlertsByNode: (nodeId) => {
    return get().alerts.filter((a) => a.nodeId === nodeId);
  },

  getAlertsBySeverity: (severity) => {
    return get().alerts.filter((a) => a.severity === severity);
  },
}));

// Re-export for convenience
export { ALERT_SEVERITY_CONFIG };
