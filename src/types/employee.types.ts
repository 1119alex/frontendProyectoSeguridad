// Tipos que coinciden con el backend

export interface User {
  id: number;
  uuid: string;
  username: string;
  email: string;
  isActive: boolean;
}

export interface Employee {
  id: number;
  user: User;
  firstName: string;
  lastName: string;
  documentType: string;
  documentNumber: string;
  phone: string | null;
  address: string | null;
  hireDate: string;
  terminationDate: string | null;
  position: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateEmployeeDto {
  // Datos del usuario
  username: string;
  email: string;
  password: string;
  roleIds?: number[];

  // Datos del empleado
  firstName: string;
  lastName: string;
  documentType: string;
  documentNumber: string;
  phone?: string;
  address?: string;
  hireDate: string;
  position?: string;
}

export interface UpdateEmployeeDto {
  firstName?: string;
  lastName?: string;
  documentType?: string;
  documentNumber?: string;
  phone?: string;
  address?: string;
  hireDate?: string;
  terminationDate?: string;
  position?: string;
  isActive?: boolean;
}

export interface EmployeeFormData {
  // Usuario
  username: string;
  email: string;
  password: string;

  // Empleado
  firstName: string;
  lastName: string;
  documentType: string;
  documentNumber: string;
  phone: string;
  address: string;
  hireDate: string;
  position: string;
}

export interface Role {
  id: number;
  name: string;
  displayName: string;
}
