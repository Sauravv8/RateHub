import api from './axios';

export interface LoginPayload { email: string; password: string; }
export interface RegisterPayload { name: string; email: string; password: string; address?: string; }
export interface ChangePasswordPayload { currentPassword: string; newPassword: string; }

export const authApi = {
  login: (data: LoginPayload) => api.post('/auth/login', data),
  register: (data: RegisterPayload) => api.post('/auth/register', data),
  changePassword: (data: ChangePasswordPayload) => api.post('/auth/change-password', data),
  getMe: () => api.get('/users/me'),
};
