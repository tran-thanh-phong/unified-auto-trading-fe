import { create } from 'zustand';
import type { Strategy } from '../types';
import { supabase } from '../lib/supabase';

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
      const { data, error } = await supabase
        .from('strategies')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      set({ strategies: data || [], loading: false });
    } catch (error) {
      console.error('Error fetching strategies:', error);
      set({ loading: false });
    }
  },

  addStrategy: async (strategy) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { error } = await supabase
        .from('strategies')
        .insert({
          ...strategy,
          user_id: user.id,
        })
        .select()
        .single();

      if (error) throw error;

      await get().fetchStrategies();
    } catch (error) {
      console.error('Error adding strategy:', error);
      throw error;
    }
  },

  updateStrategy: async (id, updates) => {
    try {
      const { error } = await supabase
        .from('strategies')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', id);

      if (error) throw error;

      await get().fetchStrategies();
    } catch (error) {
      console.error('Error updating strategy:', error);
      throw error;
    }
  },

  deleteStrategy: async (id) => {
    try {
      const { error } = await supabase.from('strategies').delete().eq('id', id);

      if (error) throw error;

      set((state) => ({
        strategies: state.strategies.filter((s) => s.id !== id),
      }));
    } catch (error) {
      console.error('Error deleting strategy:', error);
      throw error;
    }
  },
}));
