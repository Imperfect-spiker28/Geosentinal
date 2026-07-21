import type { SensorNode } from '../data/types';
import { useNodeStore } from '../stores/nodeStore';

/**
 * Node service — abstraction layer for node CRUD operations.
 * Currently uses Zustand store; swap to FastAPI for production.
 */
export const nodeService = {
  getAll(): SensorNode[] {
    return useNodeStore.getState().nodes;
  },

  getById(nodeId: string): SensorNode | undefined {
    return useNodeStore.getState().getNode(nodeId);
  },

  getOnline(): SensorNode[] {
    return useNodeStore.getState().getOnlineNodes();
  },

  getOffline(): SensorNode[] {
    return useNodeStore.getState().getOfflineNodes();
  },

  updateStatus(nodeId: string, status: SensorNode['status']): void {
    useNodeStore.getState().setNodeStatus(nodeId, status);
  },

  update(nodeId: string, updates: Partial<SensorNode>): void {
    useNodeStore.getState().updateNode(nodeId, updates);
  },
};
