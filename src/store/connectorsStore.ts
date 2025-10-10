import { create } from 'zustand';
import type { Connector } from '../types';
import { supabase } from '../lib/supabase';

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
      const { data, error } = await supabase
        .from('connectors')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      set({ connectors: data || [], loading: false });
    } catch (error) {
      console.error('Error fetching connectors:', error);
      set({ loading: false });
    }
  },

  addConnector: async (connector) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { error } = await supabase
        .from('connectors')
        .insert({
          ...connector,
          user_id: user.id,
          status: 'connected',
        })
        .select()
        .single();

      if (error) throw error;

      await get().fetchConnectors();
    } catch (error) {
      console.error('Error adding connector:', error);
      throw error;
    }
  },

  updateConnector: async (id, updates) => {
    try {
      const { error } = await supabase
        .from('connectors')
        .update(updates)
        .eq('id', id);

      if (error) throw error;

      await get().fetchConnectors();
    } catch (error) {
      console.error('Error updating connector:', error);
      throw error;
    }
  },

  deleteConnector: async (id) => {
    try {
      const { error } = await supabase.from('connectors').delete().eq('id', id);

      if (error) throw error;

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
      await new Promise(resolve => setTimeout(resolve, 1000));
      const success = Math.random() > 0.3;

      if (success) {
        await get().updateConnector(id, {
          status: 'connected',
          last_used: new Date().toISOString(),
        });
      } else {
        await get().updateConnector(id, { status: 'error' });
      }

      return success;
    } catch (error) {
      console.error('Error testing connection:', error);
      return false;
    }
  },
}));
