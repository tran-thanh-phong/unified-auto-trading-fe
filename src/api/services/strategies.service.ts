import { client, handleApiResponse, type ApiResponse } from '../client';
import type { Strategy } from '../../types';

/**
 * Strategies Service
 * Handles all strategy-related API endpoints
 *
 * NOTE: Update the endpoint paths and request/response types
 * after running `npm run generate:api` to match your backend API
 */

export const strategiesService = {
  /**
   * Fetch all strategies for the current user
   */
  async getAll(): Promise<ApiResponse<Strategy[]>> {
    return handleApiResponse(
      client.GET('/api/strategies' as any)
    );
  },

  /**
   * Get a single strategy by ID
   */
  async getById(id: string): Promise<ApiResponse<Strategy>> {
    return handleApiResponse(
      client.GET('/api/strategies/{id}' as any, {
        params: {
          path: { id },
        },
      })
    );
  },

  /**
   * Create a new strategy
   */
  async create(
    data: Omit<Strategy, 'id' | 'created_at' | 'updated_at' | 'user_id'>
  ): Promise<ApiResponse<Strategy>> {
    return handleApiResponse(
      client.POST('/api/strategies' as any, {
        body: data as any,
      })
    );
  },

  /**
   * Update an existing strategy
   */
  async update(id: string, data: Partial<Strategy>): Promise<ApiResponse<Strategy>> {
    return handleApiResponse(
      client.PATCH('/api/strategies/{id}' as any, {
        params: {
          path: { id },
        },
        body: data as any,
      })
    );
  },

  /**
   * Delete a strategy
   */
  async delete(id: string): Promise<ApiResponse<void>> {
    return handleApiResponse(
      client.DELETE('/api/strategies/{id}' as any, {
        params: {
          path: { id },
        },
      })
    );
  },

  /**
   * Validate strategy code/parameters
   */
  async validate(data: {
    engine: Strategy['engine'];
    code: string;
    parameters?: Record<string, any>;
  }): Promise<ApiResponse<{ valid: boolean; errors?: string[] }>> {
    return handleApiResponse(
      client.POST('/api/strategies/validate' as any, {
        body: data as any,
      })
    );
  },

  /**
   * Clone an existing strategy
   */
  async clone(id: string, newName: string): Promise<ApiResponse<Strategy>> {
    return handleApiResponse(
      client.POST('/api/strategies/{id}/clone' as any, {
        params: {
          path: { id },
        },
        body: { name: newName } as any,
      })
    );
  },
};
