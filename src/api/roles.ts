import axiosInstance from './axios';
import type { Role, CreateRoleDto, UpdateRoleDto } from '../types/role.types';

export const rolesApi = {
  getAll: async (): Promise<Role[]> => {
    const response = await axiosInstance.get<Role[]>('/roles');
    return response.data;
  },

  getById: async (id: number): Promise<Role> => {
    const response = await axiosInstance.get<Role>(`/roles/${id}`);
    return response.data;
  },

  create: async (data: CreateRoleDto): Promise<Role> => {
    const response = await axiosInstance.post<Role>('/roles', data);
    return response.data;
  },

  update: async (id: number, data: UpdateRoleDto): Promise<Role> => {
    const response = await axiosInstance.patch<Role>(`/roles/${id}`, data);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await axiosInstance.delete(`/roles/${id}`);
  },
};
