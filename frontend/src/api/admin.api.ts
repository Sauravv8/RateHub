import api from './axios';

export interface PaginationParams {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
  search?: string;
}

export const adminApi = {
  // Dashboard
  getDashboard: () => api.get('/admin/dashboard'),

  // Users
  getUsers: (params?: PaginationParams) => api.get('/admin/users', { params }),
  createUser: (data: unknown) => api.post('/admin/users', data),
  getUserDetail: (id: string) => api.get(`/admin/users/${id}`),
  updateUser: (id: string, data: unknown) => api.patch(`/admin/users/${id}`, data),
  deleteUser: (id: string) => api.delete(`/admin/users/${id}`),

  // Stores
  getStores: (params?: PaginationParams) => api.get('/admin/stores', { params }),
  createStore: (data: unknown) => api.post('/admin/stores', data),
  getStoreDetail: (id: string) => api.get(`/admin/stores/${id}`),
  updateStore: (id: string, data: unknown) => api.patch(`/admin/stores/${id}`, data),
  deleteStore: (id: string) => api.delete(`/admin/stores/${id}`),

  // Owner
  getOwnerDashboard: () => api.get('/admin/owner/dashboard'),
};
