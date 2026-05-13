import { apiClient } from './client';
import type { UserResponse } from '@/types';

export const roleApi = {
  getApprovers: () =>
    apiClient.get<UserResponse[]>('/approvers').then((r) => r.data),
  getReviewers: () =>
    apiClient.get<UserResponse[]>('/reviewers').then((r) => r.data),
};
