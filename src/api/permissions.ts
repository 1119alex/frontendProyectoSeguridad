import axiosInstance from './axios';
import type { Permission } from '../types/permission.types';

export const permissionsApi = {
  getAll: async (): Promise<Permission[]> => {
    const response = await axiosInstance.get<Permission[]>('/permissions');
    return response.data;
  },

  getById: async (id: number): Promise<Permission> => {
    const response = await axiosInstance.get<Permission>(`/permissions/${id}`);
    return response.data;
  },
};
