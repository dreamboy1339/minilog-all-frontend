import { apiClient } from './client';
import type {
  Page,
  TaskRequest,
  TaskResponse,
  TaskWithDeviceResponse,
} from '@/types';

interface PageParams {
  page?: number;
  size?: number;
  sort?: string;
}

export const taskApi = {
  create: (payload: TaskRequest) =>
    apiClient.post<TaskResponse>('/tasks', payload).then((r) => r.data),
  get: (id: number) =>
    apiClient.get<TaskResponse>(`/tasks/${id}`).then((r) => r.data),
  update: (id: number, payload: TaskRequest) =>
    apiClient.put<TaskResponse>(`/tasks/${id}`, payload).then((r) => r.data),
  remove: (id: number) =>
    apiClient.delete<void>(`/tasks/${id}`).then((r) => r.data),
  list: (params: PageParams = {}) =>
    apiClient.get<Page<TaskResponse>>('/tasks', { params }).then((r) => r.data),
  listWithDevice: (params: PageParams = {}) =>
    apiClient
      .get<Page<TaskWithDeviceResponse>>('/tasks/with-device', { params })
      .then((r) => r.data),
};
