import { client, handleApiResponse, type ApiResponse } from '../client';
import type { Connector } from '../../types';

/**
 * Connectors Service
 * Handles all exchange connector-related API endpoints
 *
 * NOTE: Update the endpoint paths and request/response types
 * after running `npm run generate:api` to match your backend API
 */

export const connectorsService = {
  /**
   * Fetch all connectors for the current user
   */
  async getAll(): Promise<ApiResponse<Connector[]>> {
    return handleApiResponse(
      client.GET('/api/connectors' as any)
    );
  },

  /**
   * Get a single connector by ID
   */
  async getById(id: string): Promise<ApiResponse<Connector>> {
    return handleApiResponse(
      client.GET('/api/connectors/{id}' as any, {
        params: {
          path: { id },
        },
      })
    );
  },

  /**
   * Create a new connector
   */
  async create(
    data: Omit<Connector, 'id' | 'created_at' | 'user_id' | 'status' | 'last_used'>
  ): Promise<ApiResponse<Connector>> {
    return handleApiResponse(
      client.POST('/api/connectors' as any, {
        body: data as any,
      })
    );
  },

  /**
   * Update an existing connector
   */
  async update(id: string, data: Partial<Connector>): Promise<ApiResponse<Connector>> {
    return handleApiResponse(
      client.PATCH('/api/connectors/{id}' as any, {
        params: {
          path: { id },
        },
        body: data as any,
      })
    );
  },

  /**
   * Delete a connector
   */
  async delete(id: string): Promise<ApiResponse<void>> {
    return handleApiResponse(
      client.DELETE('/api/connectors/{id}' as any, {
        params: {
          path: { id },
        },
      })
    );
  },

  /**
   * Test connection to exchange
   */
  async testConnection(id: string): Promise<ApiResponse<{
    success: boolean;
    message?: string;
    balance?: Record<string, number>;
  }>> {
    return handleApiResponse(
      client.POST('/api/connectors/{id}/test' as any, {
        params: {
          path: { id },
        },
      })
    );
  },

  /**
   * Get account balance from exchange
   */
  async getBalance(id: string): Promise<ApiResponse<Record<string, number>>> {
    return handleApiResponse(
      client.GET('/api/connectors/{id}/balance' as any, {
        params: {
          path: { id },
        },
      })
    );
  },

  /**
   * Refresh connector status
   */
  async refreshStatus(id: string): Promise<ApiResponse<Connector>> {
    return handleApiResponse(
      client.POST('/api/connectors/{id}/refresh' as any, {
        params: {
          path: { id },
        },
      })
    );
  },
};
