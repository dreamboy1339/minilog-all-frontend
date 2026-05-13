import { apiClient } from './client';
import type { FollowRequest, FollowResponse } from '@/types';

export const followApi = {
  follow: (payload: FollowRequest) =>
    apiClient.post<FollowResponse>('/follow', payload).then((r) => r.data),
  unfollow: (followeeId: number) =>
    apiClient.delete<void>(`/follow/${followeeId}`).then((r) => r.data),
  getFollowings: (followerId: number) =>
    apiClient.get<FollowResponse[]>(`/follow/${followerId}`).then((r) => r.data),
};
