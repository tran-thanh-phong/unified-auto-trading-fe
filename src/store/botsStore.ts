import { create } from 'zustand';
import type { Bot } from '../types';
import { supabase } from '../lib/supabase';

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
      const { data, error } = await supabase
        .from('bots')
        .select(`
          *,
          strategies (name)
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;

      const botsWithStrategy = data?.map((bot: any) => ({
        ...bot,
        strategy_name: bot.strategies?.name,
        exchange: bot.connector_id ? 'binance' : 'paper',
      })) || [];

      set({ bots: botsWithStrategy, loading: false });
    } catch (error) {
      console.error('Error fetching bots:', error);
      set({ loading: false });
    }
  },

  addBot: async (bot) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { error } = await supabase
        .from('bots')
        .insert({
          ...bot,
          user_id: user.id,
        })
        .select()
        .single();

      if (error) throw error;

      await get().fetchBots();
    } catch (error) {
      console.error('Error adding bot:', error);
      throw error;
    }
  },

  updateBot: async (id, updates) => {
    try {
      const { error } = await supabase
        .from('bots')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', id);

      if (error) throw error;

      await get().fetchBots();
    } catch (error) {
      console.error('Error updating bot:', error);
      throw error;
    }
  },

  deleteBot: async (id) => {
    try {
      const { error } = await supabase.from('bots').delete().eq('id', id);

      if (error) throw error;

      set((state) => ({
        bots: state.bots.filter((bot) => bot.id !== id),
      }));
    } catch (error) {
      console.error('Error deleting bot:', error);
      throw error;
    }
  },
}));
