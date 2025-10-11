import { apiClient, type ApiResponse } from './api';

export interface UserProfile {
  id: string;
  email: string;
  display_name?: string;
  timezone?: string;
  created_at: string;
  updated_at?: string;
}

export interface UpdateProfileRequest {
  display_name?: string;
  timezone?: string;
}

export interface UserStats {
  total_bots: number;
  active_bots: number;
  total_pnl: number;
  total_trades: number;
}

export const userService = {
  async getProfile(): Promise<ApiResponse<UserProfile>> {
    return apiClient.get<UserProfile>('/user/profile');
  },

  async updateProfile(data: UpdateProfileRequest): Promise<ApiResponse<UserProfile>> {
    return apiClient.patch<UserProfile>('/user/profile', data);
  },

  async getStats(): Promise<ApiResponse<UserStats>> {
    return apiClient.get<UserStats>('/user/stats');
  },

  async deleteAccount(): Promise<ApiResponse<{ message: string }>> {
    return apiClient.delete<{ message: string }>('/user/account');
  },
};
