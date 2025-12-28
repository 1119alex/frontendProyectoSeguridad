import type { Employee } from './employee.types';

export interface Store {
  id: number;
  code: string;
  name: string;
  address: string;
  city: string | null;
  phone: string | null;
  email: string | null;
  manager: Employee | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateStoreDto {
  code: string;
  name: string;
  address: string;
  city?: string;
  phone?: string;
  email?: string;
  managerId?: number;
}

export interface UpdateStoreDto {
  code?: string;
  name?: string;
  address?: string;
  city?: string;
  phone?: string;
  email?: string;
  managerId?: number;
  isActive?: boolean;
}

export interface StoreFormData {
  code: string;
  name: string;
  address: string;
  city: string;
  phone: string;
  email: string;
  managerId: string;
}
