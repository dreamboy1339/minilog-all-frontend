import { apiClient } from './client';
import type { ArticleResponse } from '@/types';

export const feedApi = {
  list: (followerId: number) =>
    apiClient
      .get<ArticleResponse[]>('/feed', { params: { followerId } })
      .then((r) => r.data),
};
