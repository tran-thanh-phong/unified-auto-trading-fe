import { client, handleApiResponse, type ApiResponse } from '../client';
import type { Bot } from '../../types';

/**
 * Bots Service
 * Handles all bot-related API endpoints
 *
 * NOTE: Update the endpoint paths and request/response types
 * after running `npm run generate:api` to match your backend API
 */

export const botsService = {
  /**
   * Fetch all bots for the current user
   */
  async getAll(): Promise<ApiResponse<Bot[]>> {
    return handleApiResponse(
      client.GET('/api/bots' as any)
    );
  },

  /**
   * Get a single bot by ID
   */
  async getById(id: string): Promise<ApiResponse<Bot>> {
    return handleApiResponse(
      client.GET('/api/bots/{id}' as any, {
        params: {
          path: { id },
        },
      })
    );
  },

  /**
   * Create a new bot
   */
  async create(
    data: Omit<Bot, 'id' | 'created_at' | 'updated_at' | 'user_id' | 'pnl' | 'pnl_percentage'>
  ): Promise<ApiResponse<Bot>> {
    return handleApiResponse(
      client.POST('/api/bots' as any, {
        body: data as any,
      })
    );
  },

  /**
   * Update an existing bot
   */
  async update(id: string, data: Partial<Bot>): Promise<ApiResponse<Bot>> {
    return handleApiResponse(
      client.PATCH('/api/bots/{id}' as any, {
        params: {
          path: { id },
        },
        body: data as any,
      })
    );
  },

  /**
   * Delete a bot
   */
  async delete(id: string): Promise<ApiResponse<void>> {
    return handleApiResponse(
      client.DELETE('/api/bots/{id}' as any, {
        params: {
          path: { id },
        },
      })
    );
  },

  /**
   * Start a bot
   */
  async start(id: string): Promise<ApiResponse<Bot>> {
    return handleApiResponse(
      client.POST('/api/bots/{id}/start' as any, {
        params: {
          path: { id },
        },
      })
    );
  },

  /**
   * Stop a bot
   */
  async stop(id: string): Promise<ApiResponse<Bot>> {
    return handleApiResponse(
      client.POST('/api/bots/{id}/stop' as any, {
        params: {
          path: { id },
        },
      })
    );
  },

  /**
   * Pause a bot
   */
  async pause(id: string): Promise<ApiResponse<Bot>> {
    return handleApiResponse(
      client.POST('/api/bots/{id}/pause' as any, {
        params: {
          path: { id },
        },
      })
    );
  },
};
