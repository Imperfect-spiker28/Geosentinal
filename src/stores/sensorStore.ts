import { create } from 'zustand';
import type { SensorReading, SensorStats, SensorKey, RiskScore } from '../data/types';
import { MOCK_NODES } from '../data/mockNodes';
import { riskEngine } from '../utils/riskEngine';
import { clamp } from '../utils/formatters';

// ─── Rolling buffer size constants ─────────────────────────────────────────
const SPARKLINE_SIZE = 30;      // mini chart points
const MAX_HISTORY = 1800;       // cap at 30min for memory (demo)

// ─── Natural drift helper ──────────────────────────────────────────────────

/** Evolve a value naturally — small random walk within bounds */
function drift(current: number, min: number, max: number, volatility: number = 0.5): number {
  const delta = (Math.random() - 0.5) * 2 * volatility;
  return clamp(current + delta, min, max);
}

/** Hour of day (0–23) from current time, used for diurnal simulation */
function getHour(): number {
  return new Date().getHours();
}

/** Is it daytime? (6AM–6PM) for solar charging simulation */
function isDaytime(): boolean {
  const h = getHour();
  return h >= 6 && h < 18;
}

// ─── Types ─────────────────────────────────────────────────────────────────

interface NodeSensorState {
  current: SensorReading;
  stats: Record<SensorKey, SensorStats>;
  riskScore: RiskScore;
  history: SensorReading[];   // rolling buffer
}

interface SensorStoreState {
  nodes: Record<string, NodeSensorState>;
  isSimulating: boolean;
  lastGlobalUpdate: number;

  // Actions
  startSimulation: () => void;
  stopSimulation: () => void;
  tick: () => void;
  resetData: () => void;
  generateRainEvent: (nodeId: string) => void;
  generateLandslideEvent: (nodeId: string) => void;
  generateAlert: (nodeId: string) => void;
}

const SENSOR_KEYS: SensorKey[] = [
  'temperature', 'humidity', 'rainfall', 'soilMoisture',
  'tiltX', 'tiltY', 'accelerationX', 'accelerationY',
];

// ─── Initial state builder ─────────────────────────────────────────────────

function createInitialReading(nodeId: string): SensorReading {
  const hour = getHour();
  // Diurnal temperature: cooler at night, warmer midday
  const baseTemp = 24 + 4 * Math.sin(((hour - 6) / 24) * Math.PI * 2);
  return {
    timestamp: Date.now(),
    nodeId,
    temperature: clamp(baseTemp + (Math.random() - 0.5) * 2, 18, 36),
    humidity: clamp(65 + (Math.random() - 0.5) * 20, 35, 100),
    rainfall: clamp(Math.random() * 10, 0, 150),
    soilMoisture: clamp(40 + Math.random() * 20, 5, 100),
    tiltX: clamp(Math.random() * 3, 0, 25),
    tiltY: clamp(Math.random() * 2.5, 0, 25),
    accelerationX: clamp(Math.random() * 0.15, 0, 2),
    accelerationY: clamp(Math.random() * 0.12, 0, 2),
  };
}

function createInitialStats(reading: SensorReading): Record<SensorKey, SensorStats> {
  const stats = {} as Record<SensorKey, SensorStats>;
  for (const key of SENSOR_KEYS) {
    const val = reading[key] as number;
    stats[key] = {
      current: val,
      min: val,
      max: val,
      avg: val,
      history: [val],
      lastUpdated: Date.now(),
      health: 'good',
    };
  }
  return stats;
}

function createInitialNodeState(nodeId: string): NodeSensorState {
  const reading = createInitialReading(nodeId);
  return {
    current: reading,
    stats: createInitialStats(reading),
    riskScore: riskEngine.calculate(reading, []),
    history: [reading],
  };
}

function buildInitialNodes(): Record<string, NodeSensorState> {
  const nodes: Record<string, NodeSensorState> = {};
  for (const node of MOCK_NODES) {
    nodes[node.id] = createInitialNodeState(node.id);
  }
  return nodes;
}

// ─── Simulation tick ───────────────────────────────────────────────────────

function evolveReading(prev: SensorReading, nodeId: string): SensorReading {
  const hour = getHour();
  // Diurnal temperature target
  const tempTarget = 24 + 4 * Math.sin(((hour - 6) / 24) * Math.PI * 2);

  // Rainfall affects soil moisture: more rain → higher moisture
  const newRainfall = drift(prev.rainfall, 0, 150, 1.5);
  const moistureDelta = newRainfall > 20 ? 0.3 : newRainfall > 5 ? 0.1 : -0.15;

  return {
    timestamp: Date.now(),
    nodeId,
    temperature: clamp(drift(prev.temperature, 18, 36, 0.3) + (tempTarget - prev.temperature) * 0.02, 18, 36),
    humidity: drift(prev.humidity, 35, 100, 0.8),
    rainfall: clamp(newRainfall, 0, 150),
    soilMoisture: clamp(drift(prev.soilMoisture + moistureDelta, 5, 100, 0.5), 5, 100),
    tiltX: drift(prev.tiltX, 0, 25, 0.1),
    tiltY: drift(prev.tiltY, 0, 25, 0.08),
    accelerationX: drift(prev.accelerationX, 0, 2, 0.02),
    accelerationY: drift(prev.accelerationY, 0, 2, 0.02),
  };
}

function updateStats(
  prevStats: Record<SensorKey, SensorStats>,
  reading: SensorReading
): Record<SensorKey, SensorStats> {
  const updated = { ...prevStats };
  for (const key of SENSOR_KEYS) {
    const val = reading[key] as number;
    const prev = prevStats[key];
    const history = [...prev.history, val].slice(-SPARKLINE_SIZE);
    const allVals = history;
    const avg = allVals.reduce((s, v) => s + v, 0) / allVals.length;

    let health: SensorStats['health'] = 'good';
    // Simple health heuristic — if value is near extremes, degrade
    if (key === 'temperature' && (val < 19 || val > 35)) health = 'warning';
    if (key === 'soilMoisture' && val > 85) health = 'warning';
    if (key === 'rainfall' && val > 80) health = 'critical';
    if (key === 'tiltX' && val > 10) health = 'warning';
    if (key === 'tiltY' && val > 10) health = 'warning';
    if (key === 'accelerationX' && val > 0.8) health = 'critical';
    if (key === 'accelerationY' && val > 0.8) health = 'critical';

    updated[key] = {
      current: val,
      min: Math.min(prev.min, val),
      max: Math.max(prev.max, val),
      avg: Math.round(avg * 100) / 100,
      history,
      lastUpdated: Date.now(),
      health,
    };
  }
  return updated;
}

// ─── Store ─────────────────────────────────────────────────────────────────

let tickInterval: ReturnType<typeof setInterval> | null = null;

export const useSensorStore = create<SensorStoreState>((set, get) => ({
  nodes: buildInitialNodes(),
  isSimulating: false,
  lastGlobalUpdate: Date.now(),

  startSimulation: () => {
    if (tickInterval) return;
    tickInterval = setInterval(() => get().tick(), 1000);
    set({ isSimulating: true });
  },

  stopSimulation: () => {
    if (tickInterval) {
      clearInterval(tickInterval);
      tickInterval = null;
    }
    set({ isSimulating: false });
  },

  tick: () => {
    set((state) => {
      const updatedNodes: Record<string, NodeSensorState> = {};

      for (const [nodeId, nodeState] of Object.entries(state.nodes)) {
        const node = MOCK_NODES.find((n) => n.id === nodeId);
        // Skip offline nodes
        if (node?.status === 'offline') {
          updatedNodes[nodeId] = nodeState;
          continue;
        }

        const newReading = evolveReading(nodeState.current, nodeId);
        const newStats = updateStats(nodeState.stats, newReading);
        const history = [...nodeState.history, newReading].slice(-MAX_HISTORY);
        const riskScore = riskEngine.calculate(newReading, history.slice(-60));

        updatedNodes[nodeId] = {
          current: newReading,
          stats: newStats,
          riskScore,
          history,
        };
      }

      return { nodes: updatedNodes, lastGlobalUpdate: Date.now() };
    });
  },

  resetData: () => {
    set({ nodes: buildInitialNodes(), lastGlobalUpdate: Date.now() });
  },

  generateRainEvent: (nodeId: string) => {
    set((state) => {
      const nodeState = state.nodes[nodeId];
      if (!nodeState) return state;

      const heavyRain: SensorReading = {
        ...nodeState.current,
        timestamp: Date.now(),
        rainfall: clamp(nodeState.current.rainfall + 60, 0, 150),
        humidity: clamp(nodeState.current.humidity + 15, 35, 100),
        soilMoisture: clamp(nodeState.current.soilMoisture + 20, 5, 100),
      };

      const newStats = updateStats(nodeState.stats, heavyRain);
      const history = [...nodeState.history, heavyRain].slice(-MAX_HISTORY);
      const riskScore = riskEngine.calculate(heavyRain, history.slice(-60));

      return {
        nodes: {
          ...state.nodes,
          [nodeId]: { current: heavyRain, stats: newStats, riskScore, history },
        },
      };
    });
  },

  generateLandslideEvent: (nodeId: string) => {
    set((state) => {
      const nodeState = state.nodes[nodeId];
      if (!nodeState) return state;

      const landslide: SensorReading = {
        ...nodeState.current,
        timestamp: Date.now(),
        rainfall: clamp(nodeState.current.rainfall + 80, 0, 150),
        soilMoisture: clamp(nodeState.current.soilMoisture + 35, 5, 100),
        tiltX: clamp(nodeState.current.tiltX + 12, 0, 25),
        tiltY: clamp(nodeState.current.tiltY + 8, 0, 25),
        accelerationX: clamp(nodeState.current.accelerationX + 1.2, 0, 2),
        accelerationY: clamp(nodeState.current.accelerationY + 0.8, 0, 2),
      };

      const newStats = updateStats(nodeState.stats, landslide);
      const history = [...nodeState.history, landslide].slice(-MAX_HISTORY);
      const riskScore = riskEngine.calculate(landslide, history.slice(-60));

      return {
        nodes: {
          ...state.nodes,
          [nodeId]: { current: landslide, stats: newStats, riskScore, history },
        },
      };
    });
  },

  generateAlert: (_nodeId: string) => {
    // Alert generation is handled by alertStore — this is a hook for dev panel
  },
}));

// ─── Battery simulation (separate slower interval) ─────────────────────────

export function simulateBattery(): void {
  setInterval(() => {
    const daytime = isDaytime();
    // Mutate MOCK_NODES battery values directly (they're the source of truth for node metadata)
    for (const node of MOCK_NODES) {
      if (node.status === 'offline') continue;
      if (daytime && node.solarCharging) {
        node.battery = clamp(node.battery + 0.05, 25, 100);
        node.voltage = clamp(3.3 + (node.battery / 100) * 0.9, 3.3, 4.2);
      } else {
        node.battery = clamp(node.battery - 0.02, 25, 100);
        node.voltage = clamp(3.3 + (node.battery / 100) * 0.9, 3.3, 4.2);
      }
      node.lastSync = Date.now();
    }
  }, 5000);
}
