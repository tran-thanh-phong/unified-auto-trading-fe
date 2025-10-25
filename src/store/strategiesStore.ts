import { create } from 'zustand';
import type { Strategy } from '../types';
import { strategiesService } from '../api/services';

interface StrategiesState {
  strategies: Strategy[];
  loading: boolean;
  fetchStrategies: () => Promise<void>;
  addStrategy: (strategy: Omit<Strategy, 'id' | 'created_at' | 'updated_at' | 'user_id'>) => Promise<void>;
  updateStrategy: (id: string, updates: Partial<Strategy>) => Promise<void>;
  deleteStrategy: (id: string) => Promise<void>;
}

export const useStrategiesStore = create<StrategiesState>((set, get) => ({
  strategies: [],
  loading: false,

  fetchStrategies: async () => {
    set({ loading: true });
    try {
      const response = await strategiesService.getAll();

      if (!response.success || !response.data) {
        throw new Error(response.error?.message || 'Failed to fetch strategies');
      }

      set({ strategies: response.data, loading: false });
    } catch (error) {
      console.error('Error fetching strategies:', error);
      set({ loading: false });
    }
  },

  addStrategy: async (strategy) => {
    try {
      const response = await strategiesService.create(strategy);

      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to create strategy');
      }

      await get().fetchStrategies();
    } catch (error) {
      console.error('Error adding strategy:', error);
      throw error;
    }
  },

  updateStrategy: async (id, updates) => {
    try {
      const response = await strategiesService.update(id, updates);

      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to update strategy');
      }

      await get().fetchStrategies();
    } catch (error) {
      console.error('Error updating strategy:', error);
      throw error;
    }
  },

  deleteStrategy: async (id) => {
    try {
      const response = await strategiesService.delete(id);

      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to delete strategy');
      }

      set((state) => ({
        strategies: state.strategies.filter((s) => s.id !== id),
      }));
    } catch (error) {
      console.error('Error deleting strategy:', error);
      throw error;
    }
  },
}));
