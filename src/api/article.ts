import { apiClient } from './client';
import type { ArticleRequest, ArticleResponse } from '@/types';

export const articleApi = {
  create: (payload: ArticleRequest) =>
    apiClient.post<ArticleResponse>('/article', payload).then((r) => r.data),
  get: (articleId: number) =>
    apiClient.get<ArticleResponse>(`/article/${articleId}`).then((r) => r.data),
  update: (articleId: number, payload: ArticleRequest) =>
    apiClient
      .put<ArticleResponse>(`/article/${articleId}`, payload)
      .then((r) => r.data),
  remove: (articleId: number) =>
    apiClient.delete<void>(`/article/${articleId}`).then((r) => r.data),
  listByAuthor: (authorId: number) =>
    apiClient
      .get<ArticleResponse[]>('/article', { params: { authorId } })
      .then((r) => r.data),
};
