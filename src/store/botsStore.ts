import { create } from 'zustand';
import type { Bot } from '../types';
import { botsService } from '../api/services';

interface BotsState {
  bots: Bot[];
  loading: boolean;
  fetchBots: () => Promise<void>;
  addBot: (bot: Omit<Bot, 'id' | 'created_at' | 'updated_at' | 'user_id' | 'pnl' | 'pnl_percentage'>) => Promise<void>;
  updateBot: (id: string, updates: Partial<Bot>) => Promise<void>;
  deleteBot: (id: string) => Promise<void>;
}

export const useBotsStore = create<BotsState>((set, get) => ({
  bots: [],
  loading: false,

  fetchBots: async () => {
    set({ loading: true });
    try {
      const response = await botsService.getAll();

      if (!response.success || !response.data) {
        throw new Error(response.error?.message || 'Failed to fetch bots');
      }

      set({ bots: response.data, loading: false });
    } catch (error) {
      console.error('Error fetching bots:', error);
      set({ loading: false });
    }
  },

  addBot: async (bot) => {
    try {
      const response = await botsService.create(bot);

      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to create bot');
      }

      await get().fetchBots();
    } catch (error) {
      console.error('Error adding bot:', error);
      throw error;
    }
  },

  updateBot: async (id, updates) => {
    try {
      const response = await botsService.update(id, updates);

      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to update bot');
      }

      await get().fetchBots();
    } catch (error) {
      console.error('Error updating bot:', error);
      throw error;
    }
  },

  deleteBot: async (id) => {
    try {
      const response = await botsService.delete(id);

      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to delete bot');
      }

      set((state) => ({
        bots: state.bots.filter((bot) => bot.id !== id),
      }));
    } catch (error) {
      console.error('Error deleting bot:', error);
      throw error;
    }
  },
}));
