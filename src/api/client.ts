import createClient from 'openapi-fetch';
import type { paths } from './generated';
import { supabase } from '../lib/supabase';

/**
 * Base API client with authentication and error handling
 * Uses openapi-fetch for type-safe API calls based on OpenAPI spec
 */

// Create the base client
const client = createClient<paths>({
  baseUrl: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5001/api',
});

// Add authentication middleware
client.use({
  async onRequest({ request }) {
    // Get JWT token from Supabase session
    const { data: { session } } = await supabase.auth.getSession();

    if (session?.access_token) {
      request.headers.set('Authorization', `Bearer ${session.access_token}`);
    }

    return request;
  },
});

export { client };

/**
 * Helper type for API responses
 * Adjust this based on your actual backend response format
 */
export interface ApiResponse<T = any> {
  data?: T;
  error?: ApiError;
  success: boolean;
}

export interface ApiError {
  message: string;
  code?: string;
  status?: number;
  details?: any;
}

/**
 * Helper function to handle API responses
 * Converts openapi-fetch response to standardized format
 */
export async function handleApiResponse<T>(
  responsePromise: Promise<{ data?: T; error?: any; response: Response }>
): Promise<ApiResponse<T>> {
  try {
    const { data, error, response } = await responsePromise;

    if (error) {
      return {
        success: false,
        error: {
          message: error.message || `Request failed with status ${response.status}`,
          code: error.code || `HTTP_${response.status}`,
          status: response.status,
          details: error,
        },
      };
    }

    return {
      success: true,
      data,
    };
  } catch (error: any) {
    return {
      success: false,
      error: {
        message: error.message || 'Network error. Please check your connection.',
        code: 'NETWORK_ERROR',
        details: error,
      },
    };
  }
}
