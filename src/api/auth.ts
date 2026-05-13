import { apiClient } from './client';
import type { AuthenticationRequest, AuthenticationResponse } from '@/types';

export const authApi = {
  login: (payload: AuthenticationRequest) =>
    apiClient
      .post<AuthenticationResponse>('/auth/login', payload)
      .then((res) => res.data),
};
