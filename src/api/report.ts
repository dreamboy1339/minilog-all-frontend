import { apiClient } from './client';
import type {
  TaskReportRequest,
  TaskReportResponse,
  TaskReportSubmitRequest,
  TaskReportUpdateRequest,
} from '@/types';

export const reportApi = {
  create: (payload: TaskReportRequest) =>
    apiClient.post<TaskReportResponse>('/reports', payload).then((r) => r.data),
  list: () =>
    apiClient.get<TaskReportResponse[]>('/reports').then((r) => r.data),
  get: (reportId: number) =>
    apiClient
      .get<TaskReportResponse>(`/reports/${reportId}`)
      .then((r) => r.data),
  update: (reportId: number, payload: TaskReportUpdateRequest) =>
    apiClient
      .put<TaskReportResponse>(`/reports/${reportId}`, payload)
      .then((r) => r.data),
  remove: (reportId: number) =>
    apiClient.delete<void>(`/reports/${reportId}`).then((r) => r.data),
  submit: (reportId: number, payload: TaskReportSubmitRequest) =>
    apiClient
      .post<TaskReportResponse>(`/reports/${reportId}/submit`, payload)
      .then((r) => r.data),
  cancel: (reportId: number) =>
    apiClient
      .post<TaskReportResponse>(`/reports/${reportId}/cancel`)
      .then((r) => r.data),
  startReview: (reportId: number) =>
    apiClient
      .post<TaskReportResponse>(`/reports/${reportId}/start-review`)
      .then((r) => r.data),
  rejectReview: (reportId: number) =>
    apiClient
      .post<TaskReportResponse>(`/reports/${reportId}/reject-review`)
      .then((r) => r.data),
  completeReview: (reportId: number) =>
    apiClient
      .post<TaskReportResponse>(`/reports/${reportId}/complete-review`)
      .then((r) => r.data),
  rejectApproval: (reportId: number) =>
    apiClient
      .post<TaskReportResponse>(`/reports/${reportId}/reject-approval`)
      .then((r) => r.data),
  approve: (reportId: number) =>
    apiClient
      .post<TaskReportResponse>(`/reports/${reportId}/approve`)
      .then((r) => r.data),
};
