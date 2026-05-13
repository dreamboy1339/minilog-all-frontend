import { apiClient } from './client';
import type { UserRequest, UserResponse } from '@/types';

export const userApi = {
  list: () => apiClient.get<UserResponse[]>('/user').then((r) => r.data),
  get: (userId: number) =>
    apiClient.get<UserResponse>(`/user/${userId}`).then((r) => r.data),
  create: (payload: UserRequest) =>
    apiClient.post<UserResponse>('/user', payload).then((r) => r.data),
  update: (userId: number, payload: UserRequest) =>
    apiClient.put<UserResponse>(`/user/${userId}`, payload).then((r) => r.data),
  remove: (userId: number) =>
    apiClient.delete<void>(`/user/${userId}`).then((r) => r.data),
};
