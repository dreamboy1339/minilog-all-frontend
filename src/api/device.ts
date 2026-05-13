import { apiClient } from './client';
import type {
  DeviceRequest,
  DeviceResponse,
  DeviceWithTasksResponse,
  Page,
} from '@/types';

interface PageParams {
  page?: number;
  size?: number;
  sort?: string;
}

export const deviceApi = {
  create: (payload: DeviceRequest) =>
    apiClient.post<DeviceResponse>('/devices', payload).then((r) => r.data),
  get: (id: number) =>
    apiClient.get<DeviceResponse>(`/devices/${id}`).then((r) => r.data),
  update: (id: number, payload: DeviceRequest) =>
    apiClient.put<DeviceResponse>(`/devices/${id}`, payload).then((r) => r.data),
  remove: (id: number) =>
    apiClient.delete<void>(`/devices/${id}`).then((r) => r.data),
  list: (params: PageParams = {}) =>
    apiClient
      .get<Page<DeviceResponse>>('/devices', { params })
      .then((r) => r.data),
  listWithTasks: (params: PageParams = {}) =>
    apiClient
      .get<Page<DeviceWithTasksResponse>>('/devices/with-tasks', { params })
      .then((r) => r.data),
};
