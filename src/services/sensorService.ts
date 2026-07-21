import type { SensorReading } from '../data/types';
import { useSensorStore } from '../stores/sensorStore';

/**
 * Sensor data service — abstraction layer between UI and data source.
 * Currently uses mock simulation; swap to FastAPI fetch calls for production.
 */
export const sensorService = {
  /** Get latest reading for a node */
  getLatestReading(nodeId: string): SensorReading | null {
    const nodeState = useSensorStore.getState().nodes[nodeId];
    return nodeState?.current ?? null;
  },

  /** Get all latest readings */
  getAllLatestReadings(): Record<string, SensorReading> {
    const nodes = useSensorStore.getState().nodes;
    const readings: Record<string, SensorReading> = {};
    for (const [id, state] of Object.entries(nodes)) {
      readings[id] = state.current;
    }
    return readings;
  },

  /** Get reading history for a node (last N points) */
  getHistory(nodeId: string, count: number = 100): SensorReading[] {
    const nodeState = useSensorStore.getState().nodes[nodeId];
    return nodeState?.history.slice(-count) ?? [];
  },

  /** Future: POST a reading from FastAPI WebSocket */
  // async submitReading(reading: SensorReading): Promise<void> {
  //   await fetch(`${API_URL}/readings`, { method: 'POST', body: JSON.stringify(reading) });
  // }
};
