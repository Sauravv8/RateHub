import api from './axios';
import { PaginationParams } from './admin.api';

export const storesApi = {
  getStores: (params?: PaginationParams) => api.get('/stores', { params }),
  rateStore: (storeId: string, value: number) => api.post(`/stores/${storeId}/rate`, { value }),
};
