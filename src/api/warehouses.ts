import axiosInstance from './axios';
import type { Warehouse, CreateWarehouseDto, UpdateWarehouseDto } from '../types/warehouse.types';

export const warehousesApi = {
  getAll: async (): Promise<Warehouse[]> => {
    const response = await axiosInstance.get<Warehouse[]>('/warehouses');
    return response.data;
  },

  getById: async (id: number): Promise<Warehouse> => {
    const response = await axiosInstance.get<Warehouse>(`/warehouses/${id}`);
    return response.data;
  },

  create: async (data: CreateWarehouseDto): Promise<Warehouse> => {
    const response = await axiosInstance.post<Warehouse>('/warehouses', data);
    return response.data;
  },

  update: async (id: number, data: UpdateWarehouseDto): Promise<Warehouse> => {
    const response = await axiosInstance.patch<Warehouse>(`/warehouses/${id}`, data);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await axiosInstance.delete(`/warehouses/${id}`);
  },
};
