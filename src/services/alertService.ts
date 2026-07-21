import type { Alert, AlertSeverity } from '../data/types';
import { useAlertStore } from '../stores/alertStore';

/**
 * Alert service — abstraction layer for alert operations.
 * Currently uses Zustand store; swap to FastAPI for production.
 */
export const alertService = {
  getAll(): Alert[] {
    return useAlertStore.getState().alerts;
  },

  getActive(): Alert[] {
    return useAlertStore.getState().getActiveAlerts();
  },

  getByNode(nodeId: string): Alert[] {
    return useAlertStore.getState().getAlertsByNode(nodeId);
  },

  getBySeverity(severity: AlertSeverity): Alert[] {
    return useAlertStore.getState().getAlertsBySeverity(severity);
  },

  acknowledge(alertId: string, user: string): void {
    useAlertStore.getState().acknowledgeAlert(alertId, user);
  },

  resolve(alertId: string): void {
    useAlertStore.getState().resolveAlert(alertId);
  },

  assign(alertId: string, assignee: string): void {
    useAlertStore.getState().assignAlert(alertId, assignee);
  },

  escalate(alertId: string, newSeverity: AlertSeverity): void {
    useAlertStore.getState().escalateAlert(alertId, newSeverity);
  },
};
