import axiosInstance from './axios';
import type { Supplier, CreateSupplierDto, UpdateSupplierDto } from '../types/supplier.types';

export const suppliersApi = {
  getAll: async (): Promise<Supplier[]> => {
    const response = await axiosInstance.get<Supplier[]>('/suppliers');
    return response.data;
  },

  getById: async (id: number): Promise<Supplier> => {
    const response = await axiosInstance.get<Supplier>(`/suppliers/${id}`);
    return response.data;
  },

  create: async (data: CreateSupplierDto): Promise<Supplier> => {
    const response = await axiosInstance.post<Supplier>('/suppliers', data);
    return response.data;
  },

  update: async (id: number, data: UpdateSupplierDto): Promise<Supplier> => {
    const response = await axiosInstance.patch<Supplier>(`/suppliers/${id}`, data);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await axiosInstance.delete(`/suppliers/${id}`);
  },
};
