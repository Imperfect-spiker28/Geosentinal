import { create } from 'zustand';
import type { SensorNode } from '../data/types';
import { MOCK_NODES } from '../data/mockNodes';

interface NodeStoreState {
  nodes: SensorNode[];

  // Actions
  getNode: (nodeId: string) => SensorNode | undefined;
  updateNode: (nodeId: string, updates: Partial<SensorNode>) => void;
  setNodeStatus: (nodeId: string, status: SensorNode['status']) => void;
  getOnlineNodes: () => SensorNode[];
  getOfflineNodes: () => SensorNode[];
}

export const useNodeStore = create<NodeStoreState>((set, get) => ({
  nodes: [...MOCK_NODES],

  getNode: (nodeId) => {
    return get().nodes.find((n) => n.id === nodeId);
  },

  updateNode: (nodeId, updates) => {
    set((s) => ({
      nodes: s.nodes.map((n) =>
        n.id === nodeId ? { ...n, ...updates } : n
      ),
    }));
  },

  setNodeStatus: (nodeId, status) => {
    set((s) => ({
      nodes: s.nodes.map((n) =>
        n.id === nodeId ? { ...n, status } : n
      ),
    }));
  },

  getOnlineNodes: () => {
    return get().nodes.filter((n) => n.status === 'online' || n.status === 'warning');
  },

  getOfflineNodes: () => {
    return get().nodes.filter((n) => n.status === 'offline');
  },
}));
