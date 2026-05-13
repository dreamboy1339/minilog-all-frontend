export type Role = 'ROLE_ADMIN' | 'ROLE_AUTHOR' | 'ROLE_REVIEWER' | 'ROLE_APPROVER';

export type TaskStatus = 'STARTED' | 'IN_PROGRESS' | 'COMPLETED';

export type ReportStatus = 'DRAFT' | 'SUBMITTED' | 'REVIEW' | 'APPROVAL' | 'APPROVED';

export interface AuthenticationRequest {
  username: string;
  password: string;
}

export interface AuthenticationResponse {
  jwt: string;
}

export interface UserRequest {
  username: string;
  password: string;
}

export interface UserResponse {
  id: number;
  username: string;
  roles?: Role[];
}

export interface ArticleRequest {
  content: string;
}

export interface ArticleResponse {
  articleId: number;
  content: string;
  authorId: number;
  authorName: string;
  createdAt: string;
}

export interface FollowRequest {
  followeeId: number;
}

export interface FollowResponse {
  followerId: number;
  followeeId: number;
}

export interface DeviceRequest {
  name: string;
  type: string;
}

export interface DeviceResponse {
  id: number;
  name: string;
  type: string;
  createdAt: string;
  updatedAt: string;
}

export interface TaskSummary {
  id: number;
  name: string;
  description?: string;
  status?: TaskStatus;
}

export interface DeviceSummary {
  id: number;
  name: string;
  type: string;
}

export interface DeviceWithTasksResponse extends DeviceResponse {
  tasks: TaskSummary[];
}

export interface TaskRequest {
  deviceId: number;
  name: string;
  description?: string;
  status?: TaskStatus;
}

export interface TaskResponse {
  id: number;
  deviceId: number;
  name: string;
  description?: string;
  status: TaskStatus;
  createdAt: string;
  updatedAt: string;
}

export interface TaskWithDeviceResponse {
  id: number;
  name: string;
  description?: string;
  status: TaskStatus;
  createdAt: string;
  updatedAt: string;
  device: DeviceSummary;
}

export interface TaskReportRequest {
  taskId: number;
  content?: string;
}

export interface TaskReportUpdateRequest {
  content?: string;
}

export interface TaskReportSubmitRequest {
  reviewerId: number;
  approverId: number;
}

export interface TaskReportResponse {
  id: number;
  taskId: number;
  authorId: number;
  authorName: string;
  reviewerId?: number;
  reviewerName?: string;
  approverId?: number;
  approverName?: string;
  content?: string;
  status: ReportStatus;
  createdAt: string;
  updatedAt: string;
}

export interface Page<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
  first: boolean;
  last: boolean;
}

export interface JwtPayload {
  sub: string;
  userId?: number;
  roles?: Role[];
  exp: number;
  iat: number;
}
