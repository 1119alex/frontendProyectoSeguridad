import type { Employee } from './employee.types';

export interface Warehouse {
  id: number;
  code: string;
  name: string;
  address: string;
  city: string | null;
  phone: string | null;
  email: string | null;
  capacityM3: number | null;
  manager: Employee | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateWarehouseDto {
  code: string;
  name: string;
  address: string;
  city?: string;
  phone?: string;
  email?: string;
  capacityM3?: number;
  managerId?: number;
}

export interface UpdateWarehouseDto {
  code?: string;
  name?: string;
  address?: string;
  city?: string;
  phone?: string;
  email?: string;
  capacityM3?: number;
  managerId?: number;
  isActive?: boolean;
}

export interface WarehouseFormData {
  code: string;
  name: string;
  address: string;
  city: string;
  phone: string;
  email: string;
  capacityM3: string;
  managerId: string;
}
