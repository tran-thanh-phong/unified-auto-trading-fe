import { create } from 'zustand';
import type { Connector } from '../types';
import { connectorsService } from '../api/services';

interface ConnectorsState {
  connectors: Connector[];
  loading: boolean;
  fetchConnectors: () => Promise<void>;
  addConnector: (connector: Omit<Connector, 'id' | 'created_at' | 'user_id' | 'status' | 'last_used'>) => Promise<void>;
  updateConnector: (id: string, updates: Partial<Connector>) => Promise<void>;
  deleteConnector: (id: string) => Promise<void>;
  testConnection: (id: string) => Promise<boolean>;
}

export const useConnectorsStore = create<ConnectorsState>((set, get) => ({
  connectors: [],
  loading: false,

  fetchConnectors: async () => {
    set({ loading: true });
    try {
      const response = await connectorsService.getAll();

      if (!response.success || !response.data) {
        throw new Error(response.error?.message || 'Failed to fetch connectors');
      }

      set({ connectors: response.data, loading: false });
    } catch (error) {
      console.error('Error fetching connectors:', error);
      set({ loading: false });
    }
  },

  addConnector: async (connector) => {
    try {
      const response = await connectorsService.create(connector);

      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to create connector');
      }

      await get().fetchConnectors();
    } catch (error) {
      console.error('Error adding connector:', error);
      throw error;
    }
  },

  updateConnector: async (id, updates) => {
    try {
      const response = await connectorsService.update(id, updates);

      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to update connector');
      }

      await get().fetchConnectors();
    } catch (error) {
      console.error('Error updating connector:', error);
      throw error;
    }
  },

  deleteConnector: async (id) => {
    try {
      const response = await connectorsService.delete(id);

      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to delete connector');
      }

      set((state) => ({
        connectors: state.connectors.filter((c) => c.id !== id),
      }));
    } catch (error) {
      console.error('Error deleting connector:', error);
      throw error;
    }
  },

  testConnection: async (id) => {
    try {
      const response = await connectorsService.testConnection(id);

      if (!response.success || !response.data) {
        await get().updateConnector(id, { status: 'error' });
        return false;
      }

      if (response.data.success) {
        await get().updateConnector(id, {
          status: 'connected',
          last_used: new Date().toISOString(),
        });
        return true;
      } else {
        await get().updateConnector(id, { status: 'error' });
        return false;
      }
    } catch (error) {
      console.error('Error testing connection:', error);
      await get().updateConnector(id, { status: 'error' });
      return false;
    }
  },
}));
