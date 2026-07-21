import { useMemo } from 'react';
import { useSensorStore } from '../stores/sensorStore';
import type { SensorReading, SensorStats, SensorKey, RiskScore } from '../data/types';

interface UseSensorDataReturn {
  reading: SensorReading | null;
  stats: Record<SensorKey, SensorStats> | null;
  riskScore: RiskScore | null;
  history: SensorReading[];
}

/**
 * Hook to subscribe to sensor data for a specific node.
 * Uses selective Zustand subscription to avoid unnecessary re-renders.
 */
export function useSensorData(nodeId: string): UseSensorDataReturn {
  const nodeState = useSensorStore((s) => s.nodes[nodeId]);

  return useMemo(() => {
    if (!nodeState) {
      return { reading: null, stats: null, riskScore: null, history: [] };
    }
    return {
      reading: nodeState.current,
      stats: nodeState.stats,
      riskScore: nodeState.riskScore,
      history: nodeState.history,
    };
  }, [nodeState]);
}

/**
 * Hook to get aggregated data across all nodes.
 */
export function useAllSensorData(): Record<string, UseSensorDataReturn> {
  const allNodes = useSensorStore((s) => s.nodes);

  return useMemo(() => {
    const result: Record<string, UseSensorDataReturn> = {};
    for (const [nodeId, nodeState] of Object.entries(allNodes)) {
      result[nodeId] = {
        reading: nodeState.current,
        stats: nodeState.stats,
        riskScore: nodeState.riskScore,
        history: nodeState.history,
      };
    }
    return result;
  }, [allNodes]);
}

/**
 * Hook to get the average risk score across all active nodes.
 */
export function useAverageRisk(): number {
  const allNodes = useSensorStore((s) => s.nodes);

  return useMemo(() => {
    const scores = Object.values(allNodes).map((n) => n.riskScore.overall);
    if (scores.length === 0) return 0;
    return Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
  }, [allNodes]);
}
