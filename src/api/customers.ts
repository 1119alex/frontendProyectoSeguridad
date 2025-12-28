import axiosInstance from './axios';
import type { Customer, CreateCustomerDto, UpdateCustomerDto } from '../types/customer.types';

export const customersApi = {
  getAll: async (): Promise<Customer[]> => {
    const response = await axiosInstance.get<Customer[]>('/customers');
    return response.data;
  },

  getById: async (id: number): Promise<Customer> => {
    const response = await axiosInstance.get<Customer>(`/customers/${id}`);
    return response.data;
  },

  create: async (data: CreateCustomerDto): Promise<Customer> => {
    const response = await axiosInstance.post<Customer>('/customers', data);
    return response.data;
  },

  update: async (id: number, data: UpdateCustomerDto): Promise<Customer> => {
    const response = await axiosInstance.patch<Customer>(`/customers/${id}`, data);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await axiosInstance.delete(`/customers/${id}`);
  },
};
