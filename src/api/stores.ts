import axiosInstance from './axios';
import type { Store, CreateStoreDto, UpdateStoreDto } from '../types/store.types';

export const storesApi = {
  getAll: async (): Promise<Store[]> => {
    const response = await axiosInstance.get<Store[]>('/stores');
    return response.data;
  },

  getById: async (id: number): Promise<Store> => {
    const response = await axiosInstance.get<Store>(`/stores/${id}`);
    return response.data;
  },

  create: async (data: CreateStoreDto): Promise<Store> => {
    const response = await axiosInstance.post<Store>('/stores', data);
    return response.data;
  },

  update: async (id: number, data: UpdateStoreDto): Promise<Store> => {
    const response = await axiosInstance.patch<Store>(`/stores/${id}`, data);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await axiosInstance.delete(`/stores/${id}`);
  },
};
